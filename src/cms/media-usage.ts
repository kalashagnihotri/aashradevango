import { APIError, type Endpoint } from 'payload'
import { visibleGalleryCards } from './cinematic-gallery'
import photos from '../../cinematic-homepage/config/photos.json'
import { canPublishWebsite, hasRole } from './access'
import { isPublicPage } from './page-visibility'
import type { SiteData } from './types'
import { safePath } from './validate'

type DraftPage = {
  id: number | string
  title: string
  path: string
  hidden?: boolean
  asset?: number
  sections?: {
    title: string
    visible?: boolean
    asset?: number
    videoAsset?: number
    items?: { title: string; asset?: number }[]
  }[]
}

type DraftWebsite = {
  cinematicGallery?: { count?: number; cards?: { title: string; asset?: number; enabled?: boolean }[] }
  cinematicStudio?: { photos?: Record<string, { asset?: number }> }
}

export type MediaReference = { href: string; page: string; placement: string; hidden?: boolean }
export type MediaUsage = { draft: MediaReference[]; published?: MediaReference[]; hasNextPage: boolean }

function draftReferences(pages: DraftPage[], website: DraftWebsite | undefined, id: number, adminPath: string) {
  const references: MediaReference[] = []
  for (const page of pages) {
    const location = { href: adminPath + '/collections/pages/' + encodeURIComponent(page.id), page: page.title }
    if (page.asset === id) references.push({ ...location, placement: 'Page header', hidden: page.hidden === true })
    for (const [sectionIndex, section] of (page.sections ?? []).entries()) {
      const prefix = `Section ${sectionIndex + 1} · ${section.title}`
      const hidden = page.hidden === true || section.visible === false
      if (section.asset === id) references.push({ ...location, placement: `${prefix} · Image`, hidden })
      if (section.videoAsset === id) references.push({ ...location, placement: `${prefix} · Video`, hidden })
      for (const [itemIndex, item] of (section.items ?? []).entries()) {
        if (item.asset === id) references.push({ ...location, placement: `${prefix} · Item ${itemIndex + 1} · ${item.title}`, hidden })
      }
    }
  }
  const gallery = website?.cinematicGallery
  const homepage = { href: adminPath + '/studio/cinematic', page: 'Cinematic homepage' }
  const visible = new Set(visibleGalleryCards(gallery?.cards ?? [], gallery?.count))
  for (const [index, card] of (gallery?.cards ?? []).entries()) {
    if (card.asset === id) references.push({
      ...homepage, placement: `Collage and reel · Card ${index + 1} · ${card.title}`,
      hidden: !visible.has(card),
    })
  }
  for (const photo of photos) {
    if (website?.cinematicStudio?.photos?.[photo.key]?.asset === id) references.push({
      ...homepage, placement: `Photo source · ${photo.title}`,
    })
  }
  return references
}

function publishedReferences(site: SiteData | undefined, filename: string) {
  const references: MediaReference[] = []
  const source = '/api/media/file/' + filename
  for (const page of site?.pages ?? []) {
    if (!isPublicPage(page) || !safePath(page.path) || page.path === '/') continue
    const location = { href: page.path, page: page.title }
    if (page.image === source) references.push({ ...location, placement: 'Page header' })
    for (const [sectionIndex, section] of (page.sections ?? []).entries()) {
      const prefix = `Section ${sectionIndex + 1} · ${section.title}`
      if (section.image === source) references.push({ ...location, placement: `${prefix} · Image` })
      if (section.video === source) references.push({ ...location, placement: `${prefix} · Video` })
      for (const [itemIndex, item] of (section.items ?? []).entries()) {
        if (item.image === source) references.push({ ...location, placement: `${prefix} · Item ${itemIndex + 1} · ${item.title}` })
      }
    }
  }
  const homepage = { href: '/', page: 'Cinematic homepage' }
  const gallery = site?.cinematicGallery
  for (const [index, card] of visibleGalleryCards(gallery?.cards ?? [], gallery?.count).entries()) {
    if (card.image === source) references.push({ ...homepage, placement: `Collage and reel · Card ${index + 1} · ${card.title}` })
  }
  for (const [key, photo] of Object.entries(site?.cinematicStudio?.photos ?? {})) {
    if (photo.image !== source) continue
    const title = photos.find(photo => photo.key === key)?.title ?? key
    references.push({ ...homepage, placement: `Photo source · ${title}` })
  }
  return references
}

const pageAssetPaths = ['asset', 'sections.asset', 'sections.videoAsset', 'sections.items.asset']

export const mediaUsageEndpoint: Endpoint = {
  path: '/:id/usage', method: 'get',
  handler: async req => {
    if (!hasRole(req.user, 'admin', 'publisher', 'editor')) throw new APIError('Media library access is required.', 403)
    const rawId = req.routeParams?.id
    const id = Number(rawId)
    const page = Number(req.query?.page ?? 1)
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id < 1) throw new APIError('Invalid media asset.', 400)
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000) throw new APIError('Invalid page number.', 400)

    const access = { depth: 0, overrideAccess: false, req, user: req.user }
    const asset = await req.payload.findByID({ collection: 'media', id, select: { filename: true }, ...access })
    const [pages, website, releases] = await Promise.all([
      req.payload.find({
        collection: 'pages', sort: 'path', page, limit: 40, ...access,
        where: { or: pageAssetPaths.map(path => ({ [path]: { equals: id } })) },
        select: { title: true, path: true, hidden: true, asset: true, sections: { title: true, visible: true, asset: true, videoAsset: true, items: { title: true, asset: true } } },
      }),
      page === 1 ? req.payload.findGlobal({ slug: 'website', select: { cinematicGallery: true, cinematicStudio: true }, ...access }) : undefined,
      page === 1 && canPublishWebsite(req.user) ? req.payload.find({
        collection: 'site-releases', limit: 1, sort: '-revision', select: { snapshot: true }, ...access,
      }) : undefined,
    ])
    const usage: MediaUsage = {
      draft: draftReferences(pages.docs as DraftPage[], website as DraftWebsite | undefined, id, req.payload.config.routes.admin),
      published: releases && (typeof asset.filename === 'string' ? publishedReferences(releases.docs[0]?.snapshot as SiteData | undefined, asset.filename) : []),
      hasNextPage: pages.hasNextPage,
    }
    return Response.json(usage, { headers: { 'Cache-Control': 'private, no-store' } })
  },
}
