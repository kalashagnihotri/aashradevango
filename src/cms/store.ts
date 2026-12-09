import { createHash } from 'node:crypto'
import { visibleGalleryCards } from './cinematic-gallery'
import { APIError, createLocalReq, ValidationError, type Payload, type PayloadRequest, type TypedUser } from 'payload'
import { canPublishWebsite } from './access'
import { releaseChanges, type ReleaseIssue, type ReleaseRecord, type ReleaseReview } from './release-review'
import { resolveStudioConfig, StudioInputError } from './studio-cinematic-data'
import { isPublicPage } from './page-visibility'
import { cleanPage, cleanSite, ContentError, referencedFiles } from './validate'
import { type SiteData } from './types'

class ReleaseContentError extends ContentError {
  constructor(message: string, readonly href: string, readonly linkLabel: string) {
    super(message)
  }
}

export async function latestRelease(payload: Payload, req?: Partial<PayloadRequest>) {
  // The active pointer is the largest committed release number, selected in one query.
  const result = await payload.find({ collection: 'site-releases', sort: '-revision', limit: 1, depth: 0, overrideAccess: true, req })
  return result.docs[0]
}
export async function draftSite(payload: Payload, user: TypedUser, req?: Partial<PayloadRequest>, preview = true) {
  const pages = await payload.find({ collection: 'pages', depth: 1, sort: 'path', limit: 501, user, req, overrideAccess: false })
  if (pages.totalDocs > 500) throw new ContentError('This site exceeds the 500-page release limit.')
  const settings = await payload.findGlobal({ slug: 'website', user, req, depth: 1, overrideAccess: false })
  try {
    const cinematicStudio = await resolveStudioConfig(payload, user, settings.cinematicStudio, preview, req)
    return cleanSite(pages.docs, { ...settings, cinematicStudio }, preview)
  } catch (error) {
    if (error instanceof StudioInputError) {
      if (preview) throw new ContentError(error.message)
      throw new ReleaseContentError(error.message, '/admin/studio/cinematic', 'Open Homepage Studio')
    }
    if (preview || !(error instanceof ContentError)) throw error
    for (const page of pages.docs) {
      try { cleanPage(page) }
      catch (pageError) {
        if (!(pageError instanceof ContentError)) throw pageError
        throw new ReleaseContentError(`${page.path} — ${pageError.message}`, `/admin/collections/pages/${encodeURIComponent(page.id)}`, 'Edit the page')
      }
    }
    if (error.message.startsWith('The homepage link')) {
      throw new ReleaseContentError(error.message, '/admin/studio/cinematic', 'Edit the homepage link')
    }
    if (error.message.includes('matching page') || error.message.includes('unique page paths')) {
      throw new ReleaseContentError(error.message, '/admin/collections/pages', 'Review pages')
    }
    throw new ReleaseContentError(error.message, '/admin/globals/website', 'Edit website settings')
  }
}

function orderKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(orderKeys)
  if (!value || typeof value !== 'object') return value
  const record = value as Record<string, unknown>
  return Object.fromEntries(Object.keys(record).sort().map(key => [key, orderKeys(record[key])]))
}

export function checksum(site: SiteData) {
  // JSONB may reorder the new nested Studio settings. Keep existing release digests compatible.
  const snapshot = site.cinematicStudio ? { ...site, cinematicStudio: orderKeys(site.cinematicStudio) } : site
  return createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')
}

async function checkAssets(payload: Payload, site: SiteData, req: PayloadRequest) {
  const filenames = [...referencedFiles(site)]
  const warnings: ReleaseIssue[] = []
  const gallery = site.cinematicGallery
  const homepageImages = new Set([
    ...visibleGalleryCards(gallery?.cards ?? [], gallery?.count).map(card => card.image),
    ...Object.values(site.cinematicStudio?.photos ?? {}).map(photo => photo?.image),
  ])
  for (let offset = 0; offset < filenames.length; offset += 200) {
    const batch = filenames.slice(offset, offset + 200)
    const { docs } = await payload.find({
      collection: 'media', depth: 0, pagination: false, overrideAccess: true, req,
      select: { filename: true, status: true, width: true, height: true },
      where: { filename: { in: batch } },
    })
    const mediaByFilename = new Map(docs.map(asset => [asset.filename, asset]))
    for (const filename of batch) {
      const asset = mediaByFilename.get(filename)
      if (asset?.status !== 'approved') {
        throw new ReleaseContentError('This release references missing, withdrawn or unapproved media. Replace the reference or approve the asset.',
          asset ? `/admin/collections/media/${encodeURIComponent(asset.id)}` : '/admin/collections/media', asset ? 'Review the media record' : 'Open Media Library')
      }
      if (homepageImages.has(`/api/media/file/${filename}`) && typeof asset.width === 'number' && typeof asset.height === 'number'
          && Math.max(asset.width, asset.height) < 1200) {
        warnings.push({ message: 'A homepage image is under 1,200 pixels on its longest side. Check it at desktop size.',
          href: `/admin/collections/media/${encodeURIComponent(asset.id)}`, linkLabel: 'Review the image' })
      }
    }
  }
  return { mediaCount: filenames.length, warnings }
}

async function withReleaseTransaction<T>(payload: Payload, user: TypedUser, expected: number, action: (req: PayloadRequest, head: Awaited<ReturnType<typeof latestRelease>>) => Promise<T>): Promise<T> {
  if (!canPublishWebsite(user)) throw new APIError('Publisher permission is required.', 403)
  if (!Number.isSafeInteger(expected) || expected < 0) throw new APIError('Check the release revision.', 400)
  const transactionID = await payload.db.beginTransaction({ isolationLevel: 'repeatable read' })
  if (transactionID == null) throw new Error('PostgreSQL transactions are required.')
  try {
    const req = await createLocalReq({ user, req: { transactionID } }, payload)
    const head = await latestRelease(payload, req)
    if (Number(head?.revision ?? 0) !== expected) throw new APIError('A release changed. Reload before continuing.', 409)
    const result = await action(req, head)
    await payload.db.commitTransaction(transactionID)
    return result
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    if (error instanceof ReleaseContentError) {
      throw new APIError(error.message, 422, { href: error.href, linkLabel: error.linkLabel })
    }
    if (error instanceof ContentError) throw new APIError(error.message, 422)
    if (error instanceof ValidationError && error.data?.collection === 'site-releases' && error.data.errors.some(field => field.path === 'revision')) {
      throw new APIError('A release changed. Reload before continuing.', 409)
    }
    if (error instanceof Error && error.cause && typeof error.cause === 'object' && 'code' in error.cause && error.cause.code === '40001') {
      throw new APIError('A release changed. Reload before continuing.', 409)
    }
    throw error
  }
}

async function releaseSite(payload: Payload, user: TypedUser, req: PayloadRequest, expected: number, rollback?: number) {
  if (rollback === undefined) return draftSite(payload, user, req, false)
  if (!Number.isSafeInteger(rollback) || rollback <= 0 || rollback >= expected) throw new APIError('Choose an earlier release.', 400)
  const previous = await payload.find({ collection: 'site-releases', where: { revision: { equals: rollback } }, limit: 1, user, req, overrideAccess: false })
  const old = previous.docs[0]
  if (!old || old.schemaVersion !== 1) throw new ContentError('This release cannot be restored.')
  const raw = old.snapshot as unknown as SiteData
  const site = cleanSite(raw.pages, raw, false, true)
  if (checksum(site) !== old.checksum) throw new ContentError('Release integrity check failed.')
  return site
}

export function reviewRelease(payload: Payload, user: TypedUser, expected: number, rollback?: number): Promise<ReleaseReview> {
  return withReleaseTransaction(payload, user, expected, async (req, head) => {
    const site = await releaseSite(payload, user, req, expected, rollback)
    const { mediaCount, warnings } = await checkAssets(payload, site, req)
    const hash = checksum(site)
    const live = head?.schemaVersion === 1 ? head.snapshot as unknown as SiteData : undefined
    return {
      revision: expected, checksum: hash, matchesLive: hash === head?.checksum, pageCount: site.pages.filter(isPublicPage).length, mediaCount,
      changes: releaseChanges(live, site), warnings,
    }
  })
}

export function commitRelease(payload: Payload, user: TypedUser, expected: number, expectedChecksum: string, rollback?: number): Promise<ReleaseRecord> {
  return withReleaseTransaction(payload, user, expected, async req => {
    const site = await releaseSite(payload, user, req, expected, rollback)
    const hash = checksum(site)
    if (hash !== expectedChecksum) throw new APIError('The reviewed content changed. Reload and review it again.', 409)
    await checkAssets(payload, site, req)
    // The unique revision also rejects simultaneous writers that saw the same head.
    // Only this internal write can append. Its immutable metadata is the release audit.
    const release = await payload.create({
      collection: 'site-releases', overrideAccess: true, req, depth: 0,
      data: { revision: expected + 1, schemaVersion: 1, checksum: hash, snapshot: JSON.parse(JSON.stringify(site)),
        actor: String(user.id), action: rollback ? 'rollback' : 'publish', sourceRevision: rollback },
    })
    return { revision: release.revision, action: release.action, actor: release.actor, createdAt: release.createdAt, sourceRevision: release.sourceRevision }
  })
}

export async function writeRelease(payload: Payload, user: TypedUser, expected: number, expectedChecksum: string, rollback?: number) {
  return (await commitRelease(payload, user, expected, expectedChecksum, rollback)).revision
}
