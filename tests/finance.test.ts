import type { PostgresAdapter } from '@payloadcms/db-postgres'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, describe, it } from 'node:test'
import { getPayload } from 'payload'
import config from '@payload-config'
import { financePool, transaction } from '../src/finance/db'
import { checkout, financeAction, order, policy, sign, validSignature, webhook } from '../src/finance/service'

describe('local domestic giving simulator', { concurrency: false, timeout: 120_000 }, () => {
  const keys: string[] = []
  const actor = 'Synthetic finance QA'
  let localDatabase = false
  let payload: Awaited<ReturnType<typeof getPayload>> | undefined

  before(async () => {
    assert.equal(process.env.LOCAL_DEMO, 'true', 'Finance tests require the local simulator')
    const db = new URL(process.env.DATABASE_URL ?? '')
    assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(db.hostname), 'Loopback database required')
    localDatabase = true
    payload = await getPayload({ config })
    assert.deepEqual(await policy(), { oneTime: true, recurring: true }, 'Seed the local giving fixtures before running this suite')
  })

  function input(frequency: 'once' | 'monthly' = 'once') {
    const requestKey = randomUUID()
    keys.push(requestKey)
    return { requestKey, amount: 25_000, donor: 'Demo supporter A', frequency, domestic: true, consent: true, mandateConsent: frequency === 'monthly' }
  }

  async function gift(id: string) {
    const result = await financePool().query('SELECT * FROM sandbox.gifts WHERE id=$1', [id])
    assert.equal(result.rowCount, 1)
    return result.rows[0]
  }

  async function events(id: string, kind: string) {
    const result = await financePool().query('SELECT * FROM sandbox.events WHERE gift=$1 AND kind=$2', [id, kind])
    return result.rows
  }

  after(async () => {
    if (!localDatabase) return
    try {
      // Renewals use independent request keys. Clean up children before their parent gifts.
      await transaction(async client => {
        const parents = await client.query('SELECT id FROM sandbox.gifts WHERE request_key=ANY($1::uuid[])', [keys])
        const parentIds = parents.rows.map(row => row.id)
        const children = await client.query('SELECT id FROM sandbox.gifts WHERE parent=ANY($1::uuid[])', [parentIds])
        const childIds = children.rows.map(row => row.id)
        const ids = [...parentIds, ...childIds]
        await client.query('DELETE FROM sandbox.events WHERE gift=ANY($1::uuid[])', [ids])
        await client.query('DELETE FROM sandbox.provider WHERE gift=ANY($1::uuid[])', [ids])
        await client.query('DELETE FROM sandbox.gifts WHERE id=ANY($1::uuid[])', [childIds])
        await client.query('DELETE FROM sandbox.gifts WHERE id=ANY($1::uuid[])', [parentIds])
      })
    } finally {
      const pool = (payload?.db as unknown as PostgresAdapter | undefined)?.pool
      await payload?.destroy()
      await Promise.all([financePool().end(),pool?.end()])
    }
  })

  it('checks signatures against the exact event body', () => {
    const raw = JSON.stringify({ id: randomUUID(), fixture: 'signature' })
    assert.ok(validSignature(raw, sign(raw)))
    assert.equal(validSignature(raw + ' ', sign(raw)), false)
    assert.equal(validSignature(raw, ''), false)
    assert.equal(validSignature(raw, 'g'.repeat(64)), false)
  })

  it('rejects a non-domestic source, missing consent and an unapproved mandate before creating an order', async () => {
    const sample = input('monthly')
    for (const invalid of [{ domestic: false }, { consent: false }, { mandateConsent: false }, { amount: 9_999 }]) {
      await assert.rejects(order({ ...sample, ...invalid }))
    }
    const stored = await financePool().query('SELECT id FROM sandbox.gifts WHERE request_key=$1', [sample.requestKey])
    assert.equal(stored.rowCount, 0)
  })

  it('returns one order for simultaneous retries and rejects a changed amount', async () => {
    const sample = input()
    const [first, second] = await Promise.all([order(sample), order(sample)])
    assert.deepEqual(first, second)
    await assert.rejects(order({ ...sample, amount: sample.amount + 100 }), /details changed/i)
    assert.equal((await gift(first.id)).amount, sample.amount)
    assert.equal((await financePool().query('SELECT gift FROM sandbox.provider WHERE gift=$1', [first.id])).rowCount, 1)
  })

  it('requires provider confirmation, deduplicates capture and ignores a late decline', async () => {
    const sample = input()
    const { id, token } = await order(sample)
    const captured = { id: randomUUID(), gift: id, amount: sample.amount, currency: 'INR', kind: 'captured' }
    const raw = JSON.stringify(captured)
    await assert.rejects(webhook(raw, sign(raw + ' ')), /signature/i)
    await assert.rejects(webhook(raw, sign(raw)), /verification pending/i)
    assert.equal((await gift(id)).receipt, null)
    await checkout(id, token, 'captured')
    const receipt = (await gift(id)).receipt
    assert.ok(receipt)
    const [capture] = await events(id, 'captured')
    const duplicate = JSON.stringify({ ...captured, id: capture.id })
    const lateDecline = JSON.stringify({ ...captured, id: randomUUID(), kind: 'failed' })
    const wrongAmount = JSON.stringify({ ...captured, id: randomUUID(), amount: sample.amount + 100 })
    await Promise.all([webhook(duplicate, sign(duplicate)), webhook(raw, sign(raw))])
    await webhook(lateDecline, sign(lateDecline))
    await assert.rejects(webhook(wrongAmount, sign(wrongAmount)), /mismatch/i)
    assert.equal((await events(id, 'captured')).length, 1)
    assert.equal((await events(id, 'failed')).length, 0)
    assert.equal((await gift(id)).receipt, receipt)
    assert.equal((await gift(id)).state, 'captured')
  })

  it('keeps an unsuccessful payment without a receipt or refundable balance', async () => {
    const { id, token } = await order(input())
    await checkout(id, token, 'failed')
    await checkout(id, token, 'captured')
    const failed = await gift(id)
    assert.equal(failed.state, 'failed')
    assert.equal(failed.receipt, null)
    await assert.rejects(financeAction(id, 'refund', 100, actor, randomUUID()), /capture/i)
  })

  it('applies a refund once, limits it to the captured balance and detects a reconciliation discrepancy', async () => {
    const sample = input()
    const { id, token } = await order(sample)
    await checkout(id, token, 'captured')
    await financeAction(id, 'reconcile', 0, actor, randomUUID())
    assert.equal((await gift(id)).reconciled, true)
    const key = randomUUID()
    await Promise.all([financeAction(id, 'refund', 10_000, actor, key), financeAction(id, 'refund', 10_000, actor, key)])
    assert.equal((await gift(id)).refunded, 10_000)
    assert.equal((await gift(id)).reconciled, false)
    assert.equal((await events(id, 'refund')).length, 1)
    for (const amount of [0, -100, sample.amount, 12.5]) {
      await assert.rejects(financeAction(id, 'refund', amount, actor, randomUUID()), /refund/i)
    }
    await financePool().query('UPDATE sandbox.provider SET refunded=$1 WHERE gift=$2', [9_999, id])
    await assert.rejects(financeAction(id, 'reconcile', 0, actor, randomUUID()), /totals differ/i)
    assert.equal((await gift(id)).reconciled, false)
    await financePool().query('UPDATE sandbox.provider SET refunded=$1 WHERE gift=$2', [10_000, id])
    await financeAction(id, 'refund', sample.amount - 10_000, actor, randomUUID())
    await financeAction(id, 'reconcile', 0, actor, randomUUID())
    assert.equal((await gift(id)).refunded, sample.amount)
    assert.equal((await gift(id)).reconciled, true)
    await assert.rejects(financeAction(id, 'refund', 1, actor, randomUUID()), /refund/i)
  })

  it('creates one renewal for a retried request and stops renewals after cancellation', async () => {
    const sample = input('monthly')
    const { id, token } = await order(sample)
    await checkout(id, token, 'captured')
    assert.equal((await gift(id)).mandate, 'active')
    const key = randomUUID()
    await financeAction(id, 'renew', 0, actor, key)
    await financeAction(id, 'renew', 0, actor, key)
    await financeAction(id, 'cancel', 0, actor, randomUUID())
    await assert.rejects(financeAction(id, 'renew', 0, actor, randomUUID()), /recurring/i)
    const renewed = await financePool().query('SELECT * FROM sandbox.gifts WHERE parent=$1', [id])
    assert.equal(renewed.rowCount, 1)
    assert.equal(renewed.rows[0].amount, sample.amount)
    assert.equal(renewed.rows[0].state, 'captured')
    assert.ok(renewed.rows[0].receipt)
    assert.equal((await gift(id)).mandate, 'cancelled')
  })
})
