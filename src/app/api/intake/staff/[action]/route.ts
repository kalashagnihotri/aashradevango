import { database, failure, readBody, reply } from '@/operations/http'
import { IntakeError, isKind, queues } from '@/operations/model'
import { actOnCase, reports, simulateDelivery } from '@/operations/service'
import { assertDemo, mayOperate } from '@/operations/storage'

export const dynamic = 'force-dynamic'
type Context = { params: Promise<{ action: string }> }

export async function GET(req: Request, { params }: Context) {
  try {
    assertDemo()
    const payload = await database()
    const { user } = await payload.auth({ headers: req.headers })
    if (!user) throw new IntakeError(401, 'Sign in to view operations.')
    const { action } = await params
    if (action === 'reports') return reply(await reports(payload, user))
    if (!mayOperate(user)) throw new IntakeError(403, 'An operations account is required.')
    const query = new URL(req.url).searchParams
    const kind = query.get('kind') || ''
    const id = query.get('id') || ''
    if (!id || !/^\d+$/.test(id)) throw new IntakeError(422, 'Select an example record.')
    if (action === 'outbox') {
      const doc = await payload.findByID({ collection: 'workflow-outbox', id, depth: 0, user, overrideAccess: false, disableErrors: true })
      if (!doc) throw new IntakeError(404, 'The sample notification could not be found.')
      return reply({ status: doc.status, attempts: doc.attempts })
    }
    if (action !== 'case' || !isKind(kind)) throw new IntakeError(404, 'The staff view could not be found.')
    const doc = await payload.findByID({ collection: queues[kind], id, depth: 0, user, overrideAccess: false, disableErrors: true })
    if (!doc) throw new IntakeError(404, 'The case could not be found.')
    const [events, operators] = await Promise.all([
      payload.find({ collection: 'case-history', where: { reference: { equals: doc.reference } }, sort: '-createdAt', depth: 0, limit: 100, user, overrideAccess: false }),
      payload.find({ collection: 'users', where: { role: { equals: 'operations' } }, depth: 0, limit: 100, select: { id: true }, overrideAccess: true }),
    ])
    return reply({
      status: doc.status, revision: doc.revision, mode: doc.modeAtSubmit, assignee: doc.assignedTo, viewer: user.id,
      preferredDate: doc.preferredDate, window: doc.window, operators: operators.docs.map((op) => op.id),
      events: events.docs.map(({ event, detail, fromStatus, toStatus, createdAt }) => ({ event, detail, fromStatus, toStatus, createdAt })),
    })
  } catch (err) { return failure(err) }
}

export async function POST(req: Request, { params }: Context) {
  try {
    assertDemo()
    const { data } = await readBody(req)
    const payload = await database()
    const { user } = await payload.auth({ headers: req.headers })
    if (!user) throw new IntakeError(401, 'Sign in to take action.')
    if (!mayOperate(user)) throw new IntakeError(403, 'An operations account is required.')
    const { action } = await params
    if (action === 'outbox') return reply(await simulateDelivery(payload, user, data))
    if (action !== 'case' || !isKind(String(data.kind))) throw new IntakeError(404, 'This staff action could not be found.')
    const kind = data.kind as keyof typeof queues
    return reply(await actOnCase(payload, user, kind, data))
  } catch (err) { return failure(err) }
}
