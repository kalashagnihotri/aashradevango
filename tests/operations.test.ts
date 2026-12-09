import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { postgresAdapter, type PostgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig, createLocalReq, getAccessResults, getPayload, type Payload } from 'payload'
import pg from 'pg'
import { workflowCollections, workflowGlobals } from '../src/operations/config'
import { checkSubmission, choices, dayInIndia, FORM_VERSION, IntakeError, kinds, modes, NOTICE, profiles, queues, validVisitDate, type Kind } from '../src/operations/model'
import { actOnCase, reports, simulateDelivery, submitExample } from '../src/operations/service'
import { parseInboxSearch, readHostedSubmission, readInbox } from '../src/operations/studio-inbox-data'
import { testEnvironment } from '../src/operations/storage'

function sample(kind: Kind): Record<string, unknown> {
  return { mode: modes[kind][0], formVersion: FORM_VERSION, noticeVersion: NOTICE, profile: profiles[0], consent: true, idempotencyKey: randomUUID(),
    ...Object.fromEntries(choices[kind].map((entry) => [entry.key, entry.options[0]])), ...(kind === 'visit' && { preferredDate: dayInIndia(1) }) }
}
const status = (expected: number) => (err: unknown) => err instanceof IntakeError && err.status === expected

test('all five forms use allowlisted data, current notice and affirmative consent', () => {
  for (const kind of kinds) {
    const mode = modes[kind][0], data = sample(kind)
    assert.ok(checkSubmission(kind, data, mode, []))
    for (const bad of [{ email: 'sample@example.invalid' }, { profile: 'unlisted profile' }, { website: 'filled' }, { consent: false }, { idempotencyKey: 'invalid' }]) {
      assert.throws(() => checkSubmission(kind, { ...data, ...bad }, mode, []), status(422))
    }
    assert.throws(() => checkSubmission(kind, { ...data, noticeVersion: 'obsolete' }, mode, []), status(409))
  }
  const behalf = { ...sample('admission'), relationship: 'A family member' }
  assert.throws(() => checkSubmission('admission', behalf, modes.admission[0], []), status(422))
  assert.ok(checkSubmission('admission', { ...behalf, authority: true }, modes.admission[0], []))
})
test('visit dates use the India calendar, lead time, horizon and blackout dates', () => {
  const midnight = Date.parse('2026-12-02T19:00:00Z')
  assert.equal(dayInIndia(0, midnight), '2026-12-03')
  assert.equal(validVisitDate('2026-12-04', [], midnight), true)
  for (const date of ['2026-12-03', '2027-01-03', '2026-11-31', 'tomorrow']) assert.equal(validVisitDate(date, [], midnight), false)
  assert.equal(validVisitDate('2026-12-04', ['2026-12-04'], midnight), false)
})

test('Postgres workflows preserve case, audit, outbox, policy and role boundaries', { skip: process.env.LOCAL_DEMO !== 'true' || !process.env.DATABASE_URL }, async (t) => {
  const db = new URL(process.env.DATABASE_URL!)
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(db.hostname), 'Workflow tests require the local demonstration database')
  const name = 'ops_test_' + randomUUID().replaceAll('-', '')
  const admin = new pg.Client({ connectionString: new URL('/postgres', db).href })
  await admin.connect()
  await admin.query('CREATE DATABASE ' + name)
  let instance: Payload | undefined
  t.after(async () => {
    try {
      if (instance) {
        const adapter = instance.db as unknown as Pick<PostgresAdapter, 'pool'>
        await instance.destroy()
        await adapter.pool.end()
      }
      await admin.query('DROP DATABASE ' + name)
    } finally { await admin.end() }
  })
  let rejectNotification = false
  const collections = workflowCollections.map((col) => col.slug !== 'workflow-outbox' ? col : {
    ...col, hooks: { ...col.hooks, beforeChange: [() => { if (rejectNotification) throw new Error('Synthetic notification insert failure') }] },
  })
  const config = buildConfig({
    secret: randomUUID(), db: postgresAdapter({ pool: { connectionString: new URL('/' + name, db).href }, push: true }),
    admin: { user: 'users', importMap: { autoGenerate: false } }, typescript: { autoGenerate: false },
    collections: [{ slug: 'users', auth: true, fields: [{ name: 'role', type: 'text', required: true }] }, ...collections], globals: workflowGlobals,
  })
  const payload = await getPayload({ config, key: name })
  instance = payload
  const operator = await payload.create({ collection: 'users', data: { email: 'ops@example.invalid', password: randomUUID(), role: 'operations' } })
  const observer = await payload.create({ collection: 'users', data: { email: 'observer@example.invalid', password: randomUUID(), role: 'observer' } })
  const administrator = await payload.create({ collection: 'users', data: { email: 'admin@example.invalid', password: randomUUID(), role: 'admin' } })
  const actor = { id: operator.id, role: 'operations' }
  await t.test('concurrent copies create one request, one event and one simulated message', async () => {
    for (const kind of kinds) {
      const data = sample(kind)
      const [a, b] = await Promise.all([submitExample(payload, kind, data), submitExample(payload, kind, data)])
      assert.equal(a.reference, b.reference)
      assert.notEqual(a.duplicate, b.duplicate)
      assert.match(a.reference, /^ASF-[0-9A-F]{16}$/)
      await assert.rejects(submitExample(payload, kind, { ...data, profile: profiles[1] }), status(409))
      assert.equal((await payload.count({ collection: queues[kind] })).totalDocs, 1)
    }
    assert.equal((await payload.count({ collection: 'case-history' })).totalDocs, 5)
    assert.equal((await payload.count({ collection: 'workflow-outbox' })).totalDocs, 5)
  })
  await t.test('only staff action service changes cases; private details stay role-scoped', async () => {
    for (const user of [null, observer, administrator]) {
      await assert.rejects(payload.find({ collection: queues.visit, overrideAccess: false, user }))
    }
    const doc = (await payload.find({ collection: queues.visit, overrideAccess: false, user: operator })).docs[0]
    await assert.rejects(payload.update({ collection: queues.visit, id: doc.id, data: { status: 'confirmed' }, user: operator, overrideAccess: false }))
    await assert.rejects(payload.create({ collection: queues.visit, data: {}, overrideAccess: false, user: null }))
    const act = (input: Record<string, unknown>) => actOnCase(payload, actor, 'visit', { id: doc.id, ...input })
    await act({ revision: 1, action: 'assign' })
    await assert.rejects(act({ revision: 1, action: 'note', note: 'Initial review complete' }), status(409))
    await assert.rejects(act({ revision: 2, action: 'transition', status: 'completed', reason: 'Administrative review complete' }), status(422))
    const confirm = { revision: 2, action: 'transition', status: 'confirmed', reason: 'Scheduling change agreed', date: dayInIndia(2), window: choices.visit[0].options[1] }
    await assert.rejects(act(confirm), status(422))
    await act({ ...confirm, humanReview: true })
    const duplicateUpdates = await Promise.allSettled([act({ revision: 3, action: 'note', note: 'Initial review complete' }), act({ revision: 3, action: 'note', note: 'Follow-up requested' })])
    assert.equal(duplicateUpdates.filter((r) => r.status === 'fulfilled').length, 1)
    assert.equal((await payload.findByID({ collection: queues.visit, id: doc.id })).confirmedDate, confirm.date)
    assert.equal((await payload.find({ collection: 'workflow-outbox', where: { template: { equals: 'Example visit / confirmed' } } })).docs.length, 1)
    const summary = await reports(payload, observer)
    assert.equal(summary.rows.length, 5)
    assert.equal(JSON.stringify(summary).includes(doc.reference), false)
    await assert.rejects(reports(payload, { role: 'finance' }), status(403))
  })
  await t.test('simulated delivery retries reach dead letter and recover once', async () => {
    const job = (await payload.find({ collection: 'workflow-outbox', limit: 1 })).docs[0]
    let attempts = 0
    for (const expected of ['retry', 'retry', 'dead_letter']) {
      const result = await simulateDelivery(payload, actor, { id: job.id, attempts, result: 'failure' })
      assert.equal(result.status, expected); attempts = result.attempts
    }
    const queued = await simulateDelivery(payload, actor, { id: job.id, attempts, result: 'requeue' })
    assert.equal(queued.status, 'queued')
    const delivered = await simulateDelivery(payload, actor, { id: job.id, attempts: queued.attempts, result: 'delivered' })
    assert.equal(delivered.status, 'delivered')
    await assert.rejects(simulateDelivery(payload, actor, { id: job.id, attempts: delivered.attempts, result: 'delivered' }), status(409))
  })
  await t.test('a notification insert failure rolls the new case and history back', async () => {
    const before = await payload.count({ collection: queues.volunteer })
    const history = await payload.count({ collection: 'case-history' })
    const data = sample('volunteer')
    rejectNotification = true
    try { await assert.rejects(submitExample(payload, 'volunteer', data), /Synthetic notification/) }
    finally { rejectNotification = false }
    assert.equal((await payload.count({ collection: queues.volunteer })).totalDocs, before.totalDocs)
    assert.equal((await payload.count({ collection: 'case-history' })).totalDocs, history.totalDocs)
    assert.equal((await submitExample(payload, 'volunteer', data)).duplicate, false)
  })
  await t.test('gates are independent, audited, and restricted to admin', async () => {
    await assert.rejects(payload.updateGlobal({ slug: 'workflow-policy', data: { admission: 'paused' }, overrideAccess: false, user: operator }))
    await payload.updateGlobal({ slug: 'workflow-policy', data: { admission: 'paused', visitBlackouts: [{ date: dayInIndia(3) }] }, overrideAccess: false, user: administrator })
    await assert.rejects(submitExample(payload, 'admission', sample('admission')), status(403))
    await assert.rejects(submitExample(payload, 'visit', { ...sample('visit'), preferredDate: dayInIndia(3) }), status(422))
    assert.ok((await submitExample(payload, 'visit', sample('visit'))).reference)
    assert.ok((await payload.count({ collection: 'case-history', where: { reference: { equals: 'POLICY' } } })).totalDocs > 0)
  })
  await t.test('invalid submissions consume the durable budget without writing a case', async () => {
    const already = await payload.count({ collection: queues.enquiry })
    let limited = false
    for (let n = 0; n < 14; n++) {
      try { await submitExample(payload, 'enquiry', { ...sample('enquiry'), consent: false }); assert.fail('Expected validation or throttling') }
      catch (err) { assert.ok(err instanceof IntakeError && [422,429].includes(err.status)); if (err.status === 429) { limited = true; break } }
    }
    assert.ok(limited)
    assert.equal((await payload.count({ collection: queues.enquiry })).totalDocs, already.totalDocs)
  })
  await t.test('the inbox paginates all readable queues and returns only routing metadata', async () => {
    const req = await createLocalReq({ user: { ...operator, collection: 'users' } }, payload)
    const permissions = await getAccessResults({ req })
    for (const user of [null, observer, administrator]) {
      const denied = await createLocalReq({ user: user ? { ...user, collection: 'users' } : undefined }, payload)
      assert.equal(await readInbox(denied, permissions, parseInboxSearch()), null)
    }
    const search = (filters?: Record<string, unknown>) => readInbox(req, permissions, parseInboxSearch(filters))
    const initial = await search()
    assert.ok(initial)
    assert.equal(initial.counts.length, 5)
    for (const kind of ['visit', 'volunteer', 'partnership'] as const) {
      for (let n = 0; n < 6; n++) await submitExample(payload, kind, sample(kind))
    }
    const first = await search()
    const last = await search({ page: '2' })
    assert.ok(first && last)
    assert.equal(first.total, initial.total + 18)
    assert.equal(first.pages, 2)
    assert.equal(first.rows.length, 20)
    const rows = [...first.rows, ...last.rows]
    assert.equal(new Set(rows.map(row => row.reference)).size, first.total)
    assert.ok(rows.every((row, index) => index === 0 || rows[index - 1].createdAt >= row.createdAt))
    assert.deepEqual(Object.keys(rows[0]).sort(), ['assignee', 'createdAt', 'id', 'kind', 'reference', 'status', 'updatedAt'])

    const confirmed = await search({ queue: 'visit', status: 'confirmed', assignee: 'mine' })
    assert.ok(confirmed)
    assert.equal(confirmed.total, 1)
    assert.equal(confirmed.rows[0].assignee, operator.id)
    const match = await search({ reference: confirmed.rows[0].reference.toLowerCase(), queue: 'visit' })
    assert.deepEqual(match?.rows, confirmed.rows)
    const day = dayInIndia(0, Date.parse(confirmed.rows[0].createdAt))
    const receivedThatDay = await search({ from: day, to: day, sort: 'oldest' })
    assert.ok(receivedThatDay?.rows.length)
    assert.ok(receivedThatDay.rows.every(row => dayInIndia(0, Date.parse(row.createdAt)) === day))
    assert.ok(receivedThatDay.rows.every((row, index) => index === 0 || receivedThatDay.rows[index - 1].createdAt <= row.createdAt))
    assert.equal((await search({ assignee: 'unassigned' }))?.total, first.total - 1)
    assert.equal((await search({ queue: 'admission', status: 'confirmed' }))?.total, 0)
  })
  await t.test('the hosted test inbox accepts and lists only sample admissions and visits', async (hosted) => {
    const origin = 'https://sample-site.vercel.app'
    const flags = { LOCAL_DEMO: 'false', VERCEL_ENV: 'production', AASHRAYALAYA_TEST_STUDIO_ORIGIN: origin, AASHRAYALAYA_TEST_WORKFLOWS: '1' }
    const previous = Object.keys(flags).map(key => [key, process.env[key]] as const)
    hosted.after(() => {
      for (const [key, value] of previous) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
    })
    const existing = await payload.find({ collection: queues.admission, limit: 1 })
    const outbox = (await payload.count({ collection: 'workflow-outbox' })).totalDocs
    const editor = await payload.create({ collection: 'users', data: { email: 'website-visitor@example.test', password: randomUUID(), role: 'editor' } })
    Object.assign(process.env, flags)
    const headers = new Headers({ host: new URL(origin).host, origin })
    const otherHost = new Headers({ host: 'other.vercel.app', origin })
    assert.equal(testEnvironment(headers), 'hosted')
    assert.equal(testEnvironment(otherHost), undefined)
    await assert.rejects(submitExample(payload, 'visit', sample('visit'), otherHost), status(403))
    await assert.rejects(submitExample(payload, 'volunteer', sample('volunteer'), headers), status(403))
    const admission = await submitExample(payload, 'admission', sample('admission'), headers)
    const visit = await submitExample(payload, 'visit', sample('visit'), headers)
    assert.equal((await payload.count({ collection: 'workflow-outbox' })).totalDocs, outbox)

    const req = await createLocalReq({ req: { headers }, user: { ...editor, collection: 'users' } }, payload)
    const permissions = await getAccessResults({ req })
    const inbox = await readInbox(req, permissions, parseInboxSearch())
    assert.deepEqual(inbox?.counts, [{ kind: 'admission', total: 1 }, { kind: 'visit', total: 1 }])
    assert.deepEqual(new Set(inbox?.rows.map(row => row.reference)), new Set([admission.reference, visit.reference]))
    const receivedVisit = inbox?.rows.find(row => row.kind === 'visit')
    const details = await readHostedSubmission(req, { queue: 'visit', submission: String(receivedVisit?.id) })
    assert.equal(details?.reference, visit.reference)
    assert.ok(details?.fields.some(field => field.value === profiles[0]))
    assert.equal(await readHostedSubmission(req, { queue: 'admission', submission: String(existing.docs[0].id) }), null)
    await assert.rejects(payload.find({ collection: queues.admission, overrideAccess: false, req: { headers }, user: null }))
  })
})
