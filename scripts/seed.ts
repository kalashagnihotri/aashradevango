import { brandAssets } from '@/content/assets'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { getPayload, type TypedUser } from 'payload'
import { pages } from '@/content/pages'
import { bootstrapToken, roles } from '@/cms/access'
import { checksum, draftSite, latestRelease, writeRelease } from '@/cms/store'
import { defaultFooter, defaultNavigation, defaultTheme } from '@/cms/types'
import { initFinance } from '@/finance/db'
import config from '@/payload.config'

const loopback = (url: string) => ['localhost','127.0.0.1','[::1]'].includes(new URL(url).hostname)
if (process.env.LOCAL_DEMO !== 'true' || !loopback(process.env.DATABASE_URL || '') || !loopback(process.env.APP_ORIGIN || '')) {
  throw new Error('The demo seed requires LOCAL_DEMO=true and loopback application and PostgreSQL URLs.')
}
const email = process.env.DEV_ADMIN_EMAIL, password = process.env.DEV_ADMIN_PASSWORD
if (!email || !email.endsWith('@example.test') || !password || password.length < 16) {
  throw new Error('Provide the synthetic @example.test administrator email and a generated local password of 16 or more characters.')
}
const localImage = (image?:string) => image && existsSync(path.resolve('public', '.' + image)) ? image : undefined
async function seed() {
  const payload = await getPayload({config})
  try {
    for (const role of roles) {
      const account = role === 'admin' ? email! : role + '@example.test'
      const found = await payload.find({collection:'users',where:{email:{equals:account}},limit:1,depth:0})
      if (found.docs.length && found.docs[0].role !== role) throw new Error('An existing demo account has an unexpected role.')
      if (!found.docs.length) await payload.create({collection:'users',data:{email:account,password:password!,role},context:{bootstrap:bootstrapToken},overrideAccess:true})
    }
    const login = await payload.login({collection:'users',data:{email:email!,password:password!}})
    if (!login.user?.id) throw new Error('Demo staff login failed.')
    const user = {...login.user,collection:'users'} as TypedUser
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
    const policy = await payload.count({collection:'giving-policy',where:{scope:{equals:'Local sandbox'}},overrideAccess:true})
    if (!policy.totalDocs) await payload.create({collection:'giving-policy',data:{scope:'Local sandbox',oneTime:true,recurring:true},overrideAccess:true})
    await initFinance()
    if (!await latestRelease(payload)) {
      const snapshot = await draftSite(payload,user,undefined,false)
      await writeRelease(payload,user,0,checksum(snapshot))
    }
    console.info('Local demo staff, working pages, first release and finance schema are ready.')
  } finally { await payload.destroy() }
}
seed().then(() => process.exit(0)).catch(error => { console.error(error instanceof Error ? error.message : 'Local seed failed.');process.exit(1) })
