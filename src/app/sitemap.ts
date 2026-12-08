import { readSite } from '@/cms/read'
import { publicSiteOrigin } from '@/cms/site-origin'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const site = await readSite()
  const origin = publicSiteOrigin()
  return site.pages.filter(page => !/[?]|donate|apply|request/.test(page.path))
    .map(page => ({ url: new URL(page.path, origin).href }))
}
