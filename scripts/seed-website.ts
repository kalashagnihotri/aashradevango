import { existsSync } from 'node:fs'
import path from 'node:path'
import type { Payload, TypedUser } from 'payload'
import { brandAssets } from '@/content/assets'
import { pages } from '@/content/pages'
import { checksum, draftSite, latestRelease, writeRelease } from '@/cms/store'
import { defaultFooter, defaultNavigation, defaultTheme } from '@/cms/types'

const localImage = (image?: string) => image && existsSync(path.resolve('public', '.' + image)) ? image : undefined

export async function seedWebsite(payload: Payload, user: TypedUser) {
  for (const page of pages) {
    const match = await payload.count({collection:'pages',where:{path:{equals:page.path}},user,overrideAccess:false})
    if (match.totalDocs) continue
    await payload.create({
      collection:'pages',user,overrideAccess:false,
      data:{...page,image:localImage(page.image),sections:page.sections.map(section => ({...section,image:localImage(section.image)}))},
    })
  }
  const site = await payload.findGlobal({slug:'website',overrideAccess:false,user})
  if (!site.revision) await payload.updateGlobal({slug:'website',data:{navigation:defaultNavigation,footer:defaultFooter,theme:defaultTheme,logo:localImage(brandAssets.horizontal),revision:0},user,overrideAccess:false})
  if (!await latestRelease(payload)) {
    const snapshot = await draftSite(payload,user,undefined,false)
    await writeRelease(payload,user,0,checksum(snapshot))
  }
}
