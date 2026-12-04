import {readSite} from '@/cms/read'
export const dynamic='force-dynamic'
export default async function sitemap(){const site=await readSite();return site.pages.filter(p=>!/[?]|donate|apply|request/.test(p.path)).map(p=>({url:new URL(p.path,process.env.APP_ORIGIN).href}))}
