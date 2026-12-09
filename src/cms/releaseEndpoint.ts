import { APIError, type Endpoint } from 'payload'
import { canPublishWebsite } from './access'
import { hostedTestStudioRequest, isHostedTestEditor } from './hosted-test-studio'
import { commitRelease, reviewRelease } from './store'
import type { ReleaseIssue } from './release-review'

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export const releaseEndpoint: Endpoint = {
  path: '/site-release-action', method: 'post',
  handler: async req => {
    return handleRelease(req).catch(error => {
      if (!(error instanceof APIError) || !error.isPublic) throw error
      const link: Partial<ReleaseIssue> = error.status === 422 ? error.data ?? {} : {}
      return Response.json({ errors: [{ message: error.message, href: link.href, linkLabel: link.linkLabel }] },
        { status: error.status, headers })
    })
  },
}

async function handleRelease(req: Parameters<Endpoint['handler']>[0]) {
  if (!req.user || !canPublishWebsite(req.user)) throw new APIError('Publisher permission is required.', 403)
  const origin = isHostedTestEditor(req.user)
    ? hostedTestStudioRequest(req.headers)?.origin
    : new URL(process.env.APP_ORIGIN || 'http://localhost:3000').origin
  if (!origin || req.headers.get('origin') !== origin) throw new APIError('A same-origin request is required.', 403)
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') throw new APIError('JSON is required.', 415)
  const body = await req.json?.().catch(() => undefined)
  if (!body || !Number.isSafeInteger(body.revision)) throw new APIError('Check the release selection.', 400)
  const review = body.action === 'review-publish' || body.action === 'review-rollback'
  const rollback = body.action === 'rollback' || body.action === 'review-rollback'
  const source = rollback ? body.source : undefined
  if ((rollback && !Number.isSafeInteger(source)) || (!review && body.action !== 'publish' && !rollback)) {
    throw new APIError('Check the release selection.', 400)
  }
  if (review) return Response.json(await reviewRelease(req.payload, req.user, body.revision, source), { headers })
  if (typeof body.checksum !== 'string' || !/^[a-f0-9]{64}$/.test(body.checksum)) {
    throw new APIError('Review the release again before continuing.', 400)
  }
  return Response.json(await commitRelease(req.payload, req.user, body.revision, body.checksum, source), { headers })
}
