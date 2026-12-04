import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readPublishedSite } from '@/cms/read'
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

export async function GET() {
  const template = await readFile(join(process.cwd(), 'public/cinematic/index.html'), 'utf8')
  let document = template
  try {
    const site = await readPublishedSite()
    if (site) document = applyPublishedSettings(template, site)
  } catch {
    console.warn('Cinematic homepage is using its bundled content while the published release is unavailable.')
  }
  return new Response(document, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}
