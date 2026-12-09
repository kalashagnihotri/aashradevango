import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload, PayloadRequest } from 'payload'
import { hostedTestStudioOrigin, hostedTestStudioRequest, isHostedTestEditor } from '@/cms/hosted-test-studio'
import { IntakeError, isObject, kinds, modes, type Kind } from './model'

const loopback = new Set(['localhost','127.0.0.1','[::1]'])
export function localDemo() {
  if (process.env.LOCAL_DEMO !== 'true') return false
  try { return loopback.has(new URL(process.env.APP_ORIGIN || '').hostname) && loopback.has(new URL(process.env.DATABASE_URL || '').hostname) }
  catch { return false }
}
export function roleOf(user: unknown) {
  return isObject(user) && typeof user.role === 'string' ? user.role : ''
}
export const mayOperate = (user: unknown) => localDemo() && roleOf(user) === 'operations'
export const mayReport = (user: unknown) => localDemo() && ['admin', 'operations', 'observer'].includes(roleOf(user))
export const mayConfigure = (user: unknown) => localDemo() && roleOf(user) === 'admin'

export type TestEnvironment = 'local' | 'hosted'
export const hostedIntakeKinds = ['admission', 'visit'] as const
export const isHostedIntakeKind = (kind: Kind) => hostedIntakeKinds.some(value => value === kind)
export const hostedTestEnabled = () => process.env.AASHRAYALAYA_TEST_WORKFLOWS === '1' && Boolean(hostedTestStudioOrigin())

export function testEnvironment(headers?: Headers): TestEnvironment | undefined {
  if (localDemo()) return 'local'
  if (headers && hostedTestEnabled() && hostedTestStudioRequest(headers)) return 'hosted'
}

export function mayReadHostedIntake(user: unknown, headers: Headers) {
  return roleOf(user) === 'editor' && isHostedTestEditor(user) && testEnvironment(headers) === 'hosted'
}

export const hostedIntakeMode = (kind: Kind) => kind === 'admission' ? 'application_open' : kind === 'visit' ? 'request_open' : 'information_only'

// Use the same Postgres connection as Payload's nested local API operations.
// The lock covers the gate read, deduplication, rate bucket and atomic case write.
export async function lockWorkflow(payload: Payload, req: Partial<PayloadRequest>, key: string) {
  const id = await req.transactionID
  if (id == null) throw new Error('Workflow transactions are required')
  const db = (payload.db as unknown as Pick<PostgresAdapter, 'sessions'>).sessions[String(id)]?.db
  if (!db) throw new Error('Workflow transaction is unavailable')
  await db.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${'asf:workflow:' + key}, 0))`)
}
export async function transaction<T>(payload: Payload, key: string, run: (req: Partial<PayloadRequest>) => Promise<T>) {
  const transactionID = await payload.db.beginTransaction()
  if (transactionID == null) throw new Error('Workflow transactions are required')
  const req = { transactionID }
  try {
    await lockWorkflow(payload, req, key)
    const result = await run(req)
    await payload.db.commitTransaction(transactionID)
    return result
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    throw error
  }
}
export async function policy(payload: Payload, kind: Kind, req?: Partial<PayloadRequest>, scope = testEnvironment()) {
  if (scope === 'hosted') return { mode: hostedIntakeMode(kind), blackouts: [] as string[] }
  if (!localDemo()) return { mode: 'information_only', blackouts: [] as string[] }
  const settings = await payload.findGlobal({ slug: 'workflow-policy', depth: 0, req, overrideAccess: true })
  const mode: unknown = settings[kind]
  const dates: unknown = settings.visitBlackouts
  const blackouts = Array.isArray(dates) ? dates.flatMap((row: unknown) => isObject(row) && typeof row.date === 'string' ? [row.date] : []) : []
  return { mode: typeof mode === 'string' && modes[kind].includes(mode) ? mode : 'information_only', blackouts }
}
export async function lockPolicy(payload: Payload, req: Partial<PayloadRequest>) {
  for (const kind of kinds) await lockWorkflow(payload, req, kind)
}
export function assertDemo() {
  if (!localDemo()) throw new IntakeError(403, 'This local example is closed.')
}
