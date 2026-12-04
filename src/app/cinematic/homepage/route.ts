import photos from '../../../../cinematic-homepage/config/photos.json'
import { applyGallery } from '../../../../cinematic-homepage/scripts/gallery.mjs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readPublishedSite, readSite } from '@/cms/read'
import { ContentError } from '@/cms/validate'
import type { SiteData } from '@/cms/types'

export const dynamic = 'force-dynamic'

function applyPublishedSettings(document: string, site: SiteData) {
  const motion = site.theme.motion
  if (motion === 'off' || motion === 'low') {
    document = document.replace('data-motion="standard"', `data-motion="${motion}"`)
  }

  // These destinations provide information. Workflow policies stay on the existing server routes.
  const information = { volunteering: '/get-involved', admissions: '/admissions' }
  for (const [action, path] of Object.entries(information)) {
    if (site.pages.some(page => page.path === path)) {
      document = document.replace(`data-action="${action}" href="#contact"`, `data-action="${action}" href="${path}"`)
    }
  }
  return document
}

const bundled = photos.map(photo => ({
  ...photo, src: '/cinematic/' + photo.local, caption: photo.illustrative ? 'Illustrative photograph' : undefined,
}))

function applyPublishedGallery(document: string, gallery: SiteData['cinematicGallery']) {
  if (!gallery) return document
  const cards = gallery.cards.length ? gallery.cards.map(card => {
    if (card.image) {
      const position = `${(card.focalX ?? 0.5) * 100}% ${(card.focalY ?? 0.5) * 100}%`
      return { title: card.title, description: card.description, src: card.image, alt: card.imageAlt,
        caption: card.imageCaption, pos: position, origin: position }
    }
    const photo = bundled.find(item => item.key === card.photo)
    if (!photo) throw new ContentError('Choose a listed card photograph.')
    return { ...photo, title: card.title, description: card.description }
  }) : bundled.slice(1)
  return applyGallery(document, cards.slice(0, gallery.count ?? cards.length))
}

function page(template: string, site: SiteData) {
  return applyPublishedSettings(applyPublishedGallery(template, site.cinematicGallery), site)
}

export async function GET(request: Request) {
  const template = await readFile(join(process.cwd(), 'public/cinematic/index.html'), 'utf8')
  const preview = new URL(request.url).searchParams.get('preview') === '1'
  let document = template
  if (preview) {
    try {
      document = page(template, await readSite(true))
    } catch (error) {
      if (error instanceof ContentError) return new Response(error.message, { status: 422, headers: { 'Cache-Control': 'no-store' } })
      throw error
    }
  } else {
    try {
      const site = await readPublishedSite()
      if (site) document = page(template, site)
    } catch {
      console.warn('Cinematic homepage is using its bundled content while the published release is unavailable.')
    }
  }
  return new Response(document, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}
