import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { notFound } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { canPublishWebsite, hasRole } from './access'
import { latestRelease } from './store'
import { cleanPage } from './validate'
import type { SiteData } from './types'
import { pageVisibilityStatus, readStudioDocument, studioImageUrl, studioMedia, type StudioSummary } from './StudioPagesData'
import { StudioPagesCatalog, StudioPagesEditor } from './StudioPages'
import { StudioAdminShell } from './StudioAdminShell'

export async function StudioPagesServer(view: AdminViewServerProps) {
  const {initPageResult,searchParams} = view
  const { req } = initPageResult
  if (!req.user || !hasRole(req.user,'admin','publisher','editor')) notFound()
  const { payload, user } = req
  const [result, release] = await Promise.all([
    payload.find({collection:'pages',depth:1,limit:500,sort:'path',req,user,overrideAccess:false}),
    latestRelease(payload, req),
  ])
  const published = new Map((release?.snapshot as SiteData | undefined)?.pages.map(page => [page.path, page]))
  const documents = result.docs.map(readStudioDocument)
  const pages = documents.map(doc => {
    const previous = published.get(doc.data.path)
    const live = !!previous && !previous.hidden
    let status:StudioSummary['status'] = previous ? 'Draft changes' : 'Unpublished'
    try {
      if (previous && isDeepStrictEqual(previous, JSON.parse(JSON.stringify(cleanPage(doc.data,true))))) status = 'Published'
    } catch {
      // The document remains available to correct incomplete fields.
    }
    return {
      id:doc.id,path:doc.data.path,title:doc.data.title,updatedAt:doc.updatedAt,
      image:studioImageUrl(doc.data),live,released:!!previous,status:pageVisibilityStatus(doc.data.hidden,live,!!previous) ?? status,
    }
  })
  const requested = searchParams?.page
  if (!requested || typeof requested !== 'string') return <StudioAdminShell view={view}><StudioPagesCatalog pages={pages}/></StudioAdminShell>
  const doc = documents.find(item => item.id === requested)
  if (!doc || doc.data.path === '/') notFound()
  const mediaResults = await Promise.all(['image/webp', 'video/mp4'].map(mimeType => payload.find({
    collection:'media',depth:0,limit:100,sort:'-updatedAt',req,user,overrideAccess:false,
    where:{and:[{mimeType:{equals:mimeType}},{status:{not_equals:'withdrawn'}}]},
  })))
  const media = mediaResults.flatMap(result => result.docs.flatMap(item => {
    const asset = studioMedia(item)
    return asset ? [asset] : []
  }))
  return <StudioAdminShell view={view}><StudioPagesEditor key={doc.id} doc={doc} pages={pages} media={media} channel={randomUUID()} publisher={canPublishWebsite(user)} /></StudioAdminShell>
}

export default StudioPagesServer
