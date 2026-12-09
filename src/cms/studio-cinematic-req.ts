import { APIError, type PayloadRequest } from 'payload'
import { hostedTestStudioRequest } from './hosted-test-studio'
import { lookupStudioAssets, resolveStudioConfig, studioAssetIDs, studioDraftFromSettings, StudioInputError } from './studio-cinematic-data'
import type { StudioDraft } from './studio-cinematic-model'
import { cleanCinematicGallery, cleanPage, validateTheme } from './validate'

export const studioHeaders = { 'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow' }

export async function studioBody(request:{headers:Headers;url?:string;body?:ReadableStream<Uint8Array>|null}, form = false) {
  const configured = process.env.APP_ORIGIN || request.url
  const origin = configured ? new URL(configured).origin : ''
  const requestOrigin = request.headers.get('origin')
  const testOrigin = hostedTestStudioRequest(request.headers)?.origin
  if (!requestOrigin || (requestOrigin !== origin && requestOrigin !== testOrigin) || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new APIError('Open this editor from the same website.',403)
  }
  const type = request.headers.get('content-type')?.split(';')[0].trim()
  if (type !== (form ? 'application/x-www-form-urlencoded' : 'application/json')) throw new APIError('Unsupported draft format.',415)
  const max = 160 * 1024
  if (Number(request.headers.get('content-length')) > max) throw new APIError('The homepage draft is too large.',413)
  const reader = request.body?.getReader()
  if (!reader) throw new APIError('The homepage draft is missing.',400)
  const chunks:Uint8Array[] = []
  let bytes = 0
  try {
    for (;;) {
      const {value,done} = await reader.read()
      if (done) break
      bytes += value.length
      if (bytes > max) {
        await reader.cancel()
        throw new APIError('The homepage draft is too large.',413)
      }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  const text = Buffer.concat(chunks).toString('utf8')
  try {
    return JSON.parse(form ? new URLSearchParams(text).get('draft') ?? '' : text) as unknown
  } catch { throw new APIError('The homepage draft could not be read.',400) }
}

export async function getStudioState(req:PayloadRequest) {
  const user = req.user!
  const [settings, release, pages] = await Promise.all([
    req.payload.findGlobal({slug:'website',req,user,depth:0,overrideAccess:false}),
    req.payload.find({collection:'site-releases',limit:1,sort:'-revision',depth:0,overrideAccess:true,req,select:{revision:true}}),
    req.payload.find({collection:'pages',limit:501,pagination:false,depth:0,overrideAccess:false,req,user,select:{path:true,title:true}}),
  ])
  const draft = studioDraftFromSettings(settings)
  const revision = typeof settings.revision === 'number' ? settings.revision : 0
  const active = release.docs[0]?.revision
  const assets = await lookupStudioAssets(req.payload,user,studioAssetIDs(draft),req)
  return {
    draft,revision,release:typeof active === 'number' ? active : null,
    assets:[...assets.values()].map(({id,alt,filename,status,width,height,focalX,focalY}) => ({id,alt,filename,status,width,height,focalX,focalY})),
    pages:pages.docs.flatMap(({path,title}) => typeof path === 'string' && typeof title === 'string' ? [{path,title}] : []),
  }
}

export async function studioRenderData(req:PayloadRequest,draft:StudioDraft,preview=true) {
  const user = req.user!
  const [assets,settings,pages,siteMap] = await Promise.all([
    lookupStudioAssets(req.payload,user,studioAssetIDs(draft),req),
    req.payload.findGlobal({slug:'website',req,user,depth:0,overrideAccess:false,select:{theme:true}}),
    req.payload.find({collection:'pages',limit:501,pagination:false,depth:0,overrideAccess:false,req,user,
      select:{path:true,title:true,intro:true,breadcrumbLabel:true,hidden:true}}),
    req.payload.find({collection:'pages',limit:1,depth:0,overrideAccess:false,req,user,
      where:{path:{equals:'/sitemap'}},select:{path:true,title:true,intro:true,
        sections:{kind:true,title:true,visible:true,items:{title:true,href:true,body:true}}}}),
  ])
  for (const action of Object.values(draft.studio.actions ?? {})) {
    if (!action?.hidden && action?.href?.startsWith('/') && !pages.docs.some(page => page.path === action.href)) {
      throw new StudioInputError(`The homepage link to ${action.href} needs a matching page.`)
    }
  }
  const cinematicStudio = await resolveStudioConfig(req.payload,user,draft.studio,preview,req,assets)
  const cards = draft.gallery.cards.map(card => {
    const asset = card.asset && card.enabled !== false ? assets.get(card.asset) : undefined
    if (card.asset && card.enabled !== false && !asset) throw new StudioInputError(`Choose an available photo for “${card.title}”.`)
    return {...card,asset}
  })
  const directorySections = siteMap.docs[0] ? cleanPage(siteMap.docs[0],true).sections : undefined
  return {
    cinematicStudio,cinematicGallery:cleanCinematicGallery({...draft.gallery,cards},preview),
    theme:validateTheme(settings.theme),
    pages:pages.docs.flatMap(({path,title,intro,breadcrumbLabel,hidden})=>
      typeof path === 'string' && typeof title === 'string' && typeof intro === 'string' ? [{
        path,title,intro,breadcrumbLabel:typeof breadcrumbLabel === 'string' ? breadcrumbLabel : undefined,
        hidden: hidden === true ? true as const : undefined,
        ...(path === '/sitemap' ? {sections:directorySections} : {}),
      }] : []),
  }
}
