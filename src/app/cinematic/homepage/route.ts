import { APIError, createLocalReq, getPayload } from 'payload'
import { notFound } from 'next/navigation'
import config from '@/payload.config'
import { hasRole } from '@/cms/access'
import { readPublishedSite, readSite } from '@/cms/read'
import { studioBridge } from '@/cms/studio-cinematic-bridge'
import { readStudioDraft, StudioInputError } from '@/cms/studio-cinematic-data'
import { readCinematicTemplate, renderCinematicPage } from '@/cms/studio-cinematic-render'
import { studioBody, studioHeaders, studioRenderData } from '@/cms/studio-cinematic-req'
import { escapeHTML } from '../../../../cinematic-homepage/scripts/gallery.mjs'
import { ContentError } from '@/cms/validate'
import { isVisualPreview, visualPreviewSite } from '@/cms/visual-preview'
import { trafficProof } from '@/traffic/server'

export const dynamic = 'force-dynamic'
const htmlHeaders = { 'Content-Type':'text/html; charset=utf-8' }

export async function GET(request:Request) {
  const url = new URL(request.url)
  const preview = url.searchParams.get('preview') === '1'
  const studio = preview && url.searchParams.get('studio') === '1'
  let document = await readCinematicTemplate()
  if (isVisualPreview()) {
    if (preview) notFound()
    document = renderCinematicPage(document,visualPreviewSite)
    return new Response(document,{headers:{...htmlHeaders,...studioHeaders}})
  }
  if (preview) {
    try {
      document = renderCinematicPage(document,await readSite(true),studio)
      if (studio) document = studioBridge(document,0)
    } catch (error) {
      if (error instanceof ContentError) return new Response(error.message,{status:422,headers:studioHeaders})
      throw error
    }
  } else {
    try {
      const site = await readPublishedSite()
      if (site) {
        document = renderCinematicPage(document,site)
        const proof = trafficProof('/', request.headers)
        if (proof) document = document.replace('</body>', `<script src="/site-traffic.js" data-page="/" data-proof="${proof}" referrerpolicy="no-referrer" async></script>\n</body>`)
      }
    } catch {
      console.warn('Cinematic homepage is using its bundled content while the published release is unavailable.')
    }
  }
  return new Response(document,{headers:{...htmlHeaders,...(preview ? studioHeaders : {'Cache-Control':'no-store'})}})
}

export async function POST(request:Request) {
  const url = new URL(request.url)
  if (isVisualPreview() || url.searchParams.get('preview') !== '1' || url.searchParams.get('studio') !== '1') notFound()
  const payload = await getPayload({config})
  const { user } = await payload.auth({headers:request.headers})
  if (!user || !hasRole(user,'admin','publisher','editor')) notFound()
  try {
    const revision = Number(url.searchParams.get('frame') ?? 0)
    if (!Number.isSafeInteger(revision) || revision < 0) throw new APIError('Invalid preview selection.',400)
    const draft = readStudioDraft(await studioBody(request,true))
    const req = await createLocalReq({user,req:{headers:request.headers}},payload)
    const [template,site] = await Promise.all([readCinematicTemplate(),studioRenderData(req,draft)])
    return new Response(studioBridge(renderCinematicPage(template,site,true),revision),{headers:{...htmlHeaders,...studioHeaders}})
  } catch (error) {
    const known = error instanceof StudioInputError || error instanceof ContentError || error instanceof APIError
    const label = known ? error.message : 'The preview could not load. Try again.'
    const status = error instanceof APIError ? error.status : known ? 422 : 500
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Preview unavailable</title><main data-studio-error role="status"><h1>Preview unavailable</h1><p>${escapeHTML(label)}</p></main></html>`,
      {headers:{...htmlHeaders,...studioHeaders},status})
  }
}
