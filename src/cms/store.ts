import { createHash } from 'node:crypto'
import { APIError, createLocalReq, type Payload, type PayloadRequest, type TypedUser } from 'payload'
import { canRelease } from './access'
import { cleanSite, ContentError, referencedFiles } from './validate'
import { type SiteData } from './types'

export async function latestRelease(payload: Payload, req?: Partial<PayloadRequest>) {
  // The active pointer is the largest committed release number, selected in one query.
  const result = await payload.find({ collection: 'site-releases', sort: '-revision', limit: 1, depth: 0, overrideAccess: true, req })
  return result.docs[0]
}
export async function draftSite(payload: Payload, user: TypedUser, req?: Partial<PayloadRequest>, preview = true) {
  const pages = await payload.find({ collection: 'pages', depth: 1, sort: 'path', limit: 501, user, req, overrideAccess: false })
  if (pages.totalDocs > 500) throw new ContentError('This site exceeds the 500-page release limit.')
  const settings = await payload.findGlobal({ slug: 'website', user, req, depth: 0, overrideAccess: false })
  return cleanSite(pages.docs, settings, preview)
}
export const checksum = (site: SiteData) => createHash('sha256').update(JSON.stringify(site)).digest('hex')
async function ensureApprovedAssets(payload: Payload, site: SiteData, req: PayloadRequest) {
  const filenames = [...referencedFiles(site)]
  if (!filenames.length) return
  const result = await payload.count({
    collection: 'media', overrideAccess: true, req,
    where: { and: [{filename: { in: filenames }}, {status: { equals: 'approved' }}] },
  })
  if (result.totalDocs !== filenames.length) throw new ContentError('This release references an image that was withdrawn or has no approval.')
}
export async function writeRelease(payload: Payload, user: TypedUser, expected: number, expectedChecksum: string, rollback?: number) {
  if (!canRelease(user)) throw new APIError('Publisher permission is required.', 403)
  if (!Number.isSafeInteger(expected) || expected < 0) throw new APIError('Check the release revision.', 400)
  const transactionID = await payload.db.beginTransaction({ isolationLevel: 'repeatable read' })
  if (transactionID == null) throw new Error('PostgreSQL transactions are required.')
  const req = await createLocalReq({ user, req: { transactionID } }, payload)
  try {
    const head = await latestRelease(payload, req)
    if (Number(head?.revision ?? 0) !== expected) throw new APIError('A release changed. Reload before continuing.', 409)
    let site: SiteData
    if (rollback !== undefined) {
      if (!Number.isSafeInteger(rollback) || rollback <= 0 || rollback >= expected) throw new APIError('Choose an earlier release.', 400)
      const previous = await payload.find({ collection: 'site-releases', where: { revision: { equals: rollback } }, limit: 1, user, req, overrideAccess: false })
      const old = previous.docs[0]
      if (!old || old.schemaVersion !== 1) throw new ContentError('This release cannot be restored.')
      const raw = old.snapshot as unknown as SiteData
      site = cleanSite(raw.pages, raw, false, true)
      if (checksum(site) !== old.checksum) throw new ContentError('Release integrity check failed.')
    } else {
      site = await draftSite(payload, user, req, false)
    }
    const hash = checksum(site)
    if (hash !== expectedChecksum) throw new APIError('The reviewed content changed. Reload and review it again.', 409)
    await ensureApprovedAssets(payload, site, req)
    // The unique revision also rejects simultaneous writers that saw the same head.
    // Only this internal write can append. Its immutable metadata is the release audit.
    await payload.create({
      collection: 'site-releases', overrideAccess: true, req, depth: 0,
      data: { revision: expected + 1, schemaVersion: 1, checksum: hash, snapshot: JSON.parse(JSON.stringify(site)),
        actor: String(user.id), action: rollback ? 'rollback' : 'publish', sourceRevision: rollback },
    })
    await payload.db.commitTransaction(transactionID)
    return expected + 1
  } catch (err) {
    await payload.db.rollbackTransaction(transactionID)
    if (err instanceof ContentError) throw new APIError(err.message, 422)
    throw err
  }
}
