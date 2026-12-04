import { APIError, type Endpoint } from 'payload'
import { canRelease } from './access'
import { writeRelease } from './store'

export const releaseEndpoint: Endpoint = {
  path: '/site-release-action', method: 'post',
  handler: async req => {
    if (!req.user || !canRelease(req.user)) throw new APIError('Publisher permission is required.',403)
    const origin = process.env.APP_ORIGIN || 'http://localhost:3000'
    if (req.headers.get('origin') !== new URL(origin).origin) throw new APIError('A same-origin request is required.',403)
    if (!req.headers.get('content-type')?.startsWith('application/json')) throw new APIError('JSON is required.',415)
    const body = await req.json?.()
    if (!body || !Number.isSafeInteger(body.revision) || !/^[a-f0-9]{64}$/.test(body.checksum) ||
        !['publish','rollback'].includes(body.action) || (body.action === 'rollback' && !Number.isSafeInteger(body.source))) {
      throw new APIError('Check the release selection.',400)
    }
    const revision = await writeRelease(req.payload, req.user, body.revision, body.checksum, body.action === 'rollback' ? body.source : undefined)
    return Response.json({revision}, {headers:{'Cache-Control':'private, no-store'}})
  },
}
