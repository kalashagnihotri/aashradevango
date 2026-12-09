import { createHash, randomBytes } from 'node:crypto'
import type { Payload, PayloadRequest } from 'payload'
import { checkSubmission, choices, FORM_VERSION, IntakeError, isObject, isOpen, kinds, nextStatuses, notes, NOTICE, queues, reasons, validVisitDate, type Kind } from './model'
import { isHostedIntakeKind, mayOperate, mayReport, policy, testEnvironment, transaction } from './storage'

type Req = Partial<PayloadRequest>
type Actor = { id: number | string; role?: string }
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const limit = 12

async function takeAttempt(payload: Payload, req: Req, kind: Kind) {
  const minute = String(Math.floor(Date.now() / 60_000))
  const bucket = (await payload.find({ collection: 'workflow-rate-buckets', where: { bucket: { equals: kind } }, limit: 1, depth: 0, req })).docs[0]
  const used = bucket?.minute === minute ? Number(bucket.used) : 0
  if (used >= limit) throw new IntakeError(429, 'This example queue is busy. Try again in one minute.')
  const data = { bucket: kind, minute, used: used + 1 }
  if (bucket) await payload.update({ collection: 'workflow-rate-buckets', id: bucket.id, data, req })
  else await payload.create({ collection: 'workflow-rate-buckets', data, req })
}
async function event(payload: Payload, req: Req, reference: string, eventKey: string, event: string, actor: string, more: Record<string, string> = {}) {
  await payload.create({ collection: 'case-history', req, data: { reference, eventKey, event, actor, ...more } })
}
async function queue(payload: Payload, req: Req, reference: string, dedupKey: string, template: string, schedule?: { date: string; window: string }) {
  await payload.create({ collection: 'workflow-outbox', req, data: { reference, dedupKey, template, status: 'queued', attempts: 0,
    ...(schedule && { confirmedDate: schedule.date, confirmedWindow: schedule.window }) } })
}

export async function submitExample(payload: Payload, kind: Kind, input: unknown, headers?: Headers) {
  const scope = testEnvironment(headers)
  if (!scope || (scope === 'hosted' && !isHostedIntakeKind(kind))) throw new IntakeError(403, 'This example form is closed.')
  const hosted = scope === 'hosted'
  const result = await transaction(payload, kind, async (req) => {
    const { mode, blackouts } = await policy(payload, kind, req, scope)
    if (!isOpen(kind, mode)) throw new IntakeError(403, 'This example form is closed. You can still read the information on this page.')
    const data = isObject(input) ? input : {}
    const key = typeof data.idempotencyKey === 'string' && data.idempotencyKey.length === 36
      ? hash((hosted ? 'hosted:' : '') + kind + ':' + data.idempotencyKey) : ''
    // Canonical key order allows a replay from another JSON encoder.
    const canonical = Object.keys(data).filter((k) => k !== 'idempotencyKey').sort().map((k) => [k, data[k]])
    const requestHash = hash(JSON.stringify(canonical))
    if (key) {
      const existing = (await payload.find({ collection: queues[kind], where: { idempotencyHash: { equals: key } }, limit: 1, depth: 0, req, showHiddenFields: true })).docs[0]
      if (existing) {
        if (existing.requestHash !== requestHash) throw new IntakeError(409, 'This submission key already belongs to a different example. Reload to start again.')
        return { reference: String(existing.reference), duplicate: true }
      }
    }
    await takeAttempt(payload, req, kind)
    let checked: ReturnType<typeof checkSubmission>
    try { checked = checkSubmission(kind, input, mode, blackouts) }
    catch (err) {
      // Commit the durable abuse counter for invalid inputs as well.
      if (err instanceof IntakeError) return err
      throw err
    }
    const reference = 'ASF-' + randomBytes(8).toString('hex').toUpperCase()
    await payload.create({
      collection: queues[kind], req, data: {
        ...checked.fields, reference, formVersion: FORM_VERSION, noticeVersion: NOTICE, consentedAt: new Date().toISOString(),
        status: 'new', modeAtSubmit: mode, revision: 1, idempotencyHash: key, requestHash,
        ...(hosted && { hostedExample: true }),
      },
    })
    await event(payload, req, reference, reference + ':1', 'Received', 'Sample form', { toStatus: 'new' })
    if (!hosted) await queue(payload, req, reference, reference + ':received', 'Sample request received')
    return { reference, duplicate: false }
  })
  if (result instanceof IntakeError) throw result
  return result
}

const actorName = (actor: Actor) => 'Staff ' + actor.id
export async function actOnCase(payload: Payload, actor: Actor, kind: Kind, input: Record<string, unknown>) {
  if (!mayOperate(actor)) throw new IntakeError(403, 'An operations account is required.')
  const { id, revision, action } = input
  if (typeof id !== 'number' && typeof id !== 'string') throw new IntakeError(422, 'Select a case.')
  return transaction(payload, queues[kind] + ':' + id, async (req) => {
    const doc = await payload.findByID({ collection: queues[kind], id, depth: 0, req, disableErrors: true })
    if (!doc) throw new IntakeError(404, 'The example case could not be found.')
    if (!Number.isInteger(revision) || revision !== doc.revision) throw new IntakeError(409, 'This case changed. Refresh it before taking action.')
    const next = Number(revision) + 1
    const update: Record<string, unknown> = { revision: next }
    const trace: Record<string, string> = {}
    let name: string
    let template: string | undefined
    let schedule: { date: string; window: string } | undefined
    if (action === 'assign') {
      if (['archived', 'closed'].includes(doc.status)) throw new IntakeError(422, 'Reopen this case before assigning it.')
      const assignee = input.assigneeId ?? actor.id
      if (typeof assignee !== 'number' && typeof assignee !== 'string') throw new IntakeError(422, 'Select an operations user.')
      const staff = await payload.findByID({ collection: 'users', id: assignee, req, depth: 0, disableErrors: true })
      if (!mayOperate(staff)) throw new IntakeError(422, 'Select an operations user.')
      if (String(doc.assignedTo) === String(assignee)) throw new IntakeError(422, 'This person already owns the case.')
      name = 'Assignment'; update.assignedTo = staff!.id; trace.detail = 'Assigned to staff ' + staff!.id
      if (doc.status === 'new') { update.status = 'assigned'; trace.fromStatus = 'new'; trace.toStatus = 'assigned' }
    } else if (action === 'note') {
      if (typeof input.note !== 'string' || !notes.includes(input.note)) throw new IntakeError(422, 'Choose a sample note.')
      name = 'Staff note'; trace.detail = input.note
    } else if (action === 'transition') {
      if (!doc.assignedTo || String(doc.assignedTo) !== String(actor.id)) throw new IntakeError(403, 'Assign this case to yourself before changing its status.')
      if (typeof input.status !== 'string' || !nextStatuses(kind, doc.status, doc.modeAtSubmit).includes(input.status)) throw new IntakeError(422, 'Choose an available next status.')
      if (typeof input.reason !== 'string' || !reasons.includes(input.reason)) throw new IntakeError(422, 'Choose a reason for the change.')
      if (['accepted', 'declined', 'approved', 'confirmed'].includes(input.status) && input.humanReview !== true) throw new IntakeError(422, 'A human reviewer must acknowledge this decision and its notification.')
      if (kind === 'visit' && ['confirmed', 'proposed'].includes(input.status)) {
        const { blackouts } = await policy(payload, kind, req)
        if (!validVisitDate(input.date, blackouts) || typeof input.window !== 'string' || !choices.visit[0].options.includes(input.window)) throw new IntakeError(422, 'Choose an available date and window in India.')
        schedule = { date: input.date as string, window: input.window }
        update.confirmedDate = input.status === 'confirmed' ? schedule.date : null
        update.confirmedWindow = input.status === 'confirmed' ? schedule.window : null
      }
      name = 'Status change'; update.status = input.status
      trace.fromStatus = String(doc.status); trace.toStatus = input.status
      trace.detail = input.reason + (schedule ? ' / ' + schedule.date + ' / ' + schedule.window + ' IST' : '')
      if (['confirmed','proposed','accepted','declined','approved','cancelled','awaiting_reply'].includes(input.status)) template = 'Example ' + kind + ' / ' + input.status
    } else throw new IntakeError(422, 'Select a supported case action.')
    await payload.update({ collection: queues[kind], id, data: update, req })
    const key = doc.reference + ':' + next
    await event(payload, req, doc.reference, key, name, actorName(actor), trace)
    if (template) await queue(payload, req, doc.reference, key, template, schedule)
    return { revision: next }
  })
}

export async function simulateDelivery(payload: Payload, actor: Actor, input: Record<string, unknown>) {
  if (!mayOperate(actor)) throw new IntakeError(403, 'An operations account is required.')
  const { id, result, attempts } = input
  if ((typeof id !== 'number' && typeof id !== 'string') || !['delivered', 'failure', 'requeue'].includes(String(result))) throw new IntakeError(422, 'Select a notification and outcome.')
  return transaction(payload, 'outbox:' + id, async (req) => {
    const job = await payload.findByID({ collection: 'workflow-outbox', id, req, depth: 0, disableErrors: true })
    if (!job) throw new IntakeError(404, 'The sample notification could not be found.')
    if (job.attempts !== attempts || job.status === 'delivered' || (result === 'requeue') !== (job.status === 'dead_letter')) throw new IntakeError(409, 'Refresh to see the current notification state.')
    const count = Number(job.attempts) + 1
    const status = result === 'delivered' ? 'delivered' : result === 'requeue' ? 'queued' : count % 4 === 3 ? 'dead_letter' : 'retry'
    await payload.update({ collection: 'workflow-outbox', id, data: { status, attempts: count }, req })
    await event(payload, req, job.reference, 'job:' + id + ':' + count, 'Simulated notification', actorName(actor), { detail: status })
    return { status, attempts: count }
  })
}

export async function reports(payload: Payload, user: unknown) {
  if (!mayReport(user)) throw new IntakeError(403, 'Sign in with a report-reading role.')
  const rows = await Promise.all(kinds.map(async (kind) => {
    const [total, unassigned] = await Promise.all([
      payload.count({ collection: queues[kind] }), payload.count({ collection: queues[kind], where: { status: { equals: 'new' } } }),
    ])
    return { kind, total: total.totalDocs, new: unassigned.totalDocs }
  }))
  const statuses = ['queued', 'retry', 'dead_letter', 'delivered']
  const notifications = await Promise.all(statuses.map(async (status) => ({
    status, count: (await payload.count({ collection: 'workflow-outbox', where: { status: { equals: status } } })).totalDocs,
  })))
  return { rows, notifications }
}
