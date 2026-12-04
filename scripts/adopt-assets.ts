import {getPayload,type TypedUser} from 'payload'
import {pages} from '@/content/pages'
import {brandAssets} from '@/content/assets'
import {checksum,draftSite,latestRelease,writeRelease} from '@/cms/store'
import config from '@payload-config'

const loopback = (value?:string) => ['127.0.0.1','localhost','[::1]'].includes(new URL(value || 'http://invalid').hostname)
if (process.env.LOCAL_DEMO !== 'true' || !loopback(process.env.APP_ORIGIN) || !loopback(process.env.DATABASE_URL)) throw Error('Loopback demo only')
const payload = await getPayload({config})
try {
  const login = await payload.login({collection:'users',data:{email:process.env.DEV_ADMIN_EMAIL!,password:process.env.DEV_ADMIN_PASSWORD!}})
  const user = {...login.user,collection:'users'} as TypedUser
  const active = await latestRelease(payload)
  if (!active) throw Error('Run the seed first.')
  const before = await draftSite(payload,user,undefined,false)
  const matched = checksum(before) === active.checksum
  let changes = 0
  for (const page of pages) {
    const existing = (await payload.find({collection:'pages',user,overrideAccess:false,depth:0,limit:1,where:{path:{equals:page.path}}})).docs[0]
    if (!existing) continue
    const legacy = (row: Record<string,unknown>) => !row.asset && /^\/images\/(belonging|companionship|hills)\.webp$/.test(String(row.image||''))
    const image = page.image && legacy(existing) ? {image:page.image,imageAlt:page.imageAlt} : {}
    let changed = !!image.image
    const sections = (existing.sections || []).map((section: Record<string,unknown>) => {
      const selected = page.sections.find(s => s.title===section.title && s.kind===section.kind)
      if (!selected?.image || !legacy(section)) return section
      changed=true
      return {...section,image:selected.image,imageAlt:selected.imageAlt}
    })
    if (changed) {
      await payload.update({collection:'pages',id:existing.id,user,overrideAccess:false,data:{revision:existing.revision,...image,sections}})
      changes++
    }
  }
  const website = await payload.findGlobal({slug:'website',user,overrideAccess:false})
  if (website.logo==='/images/emblem.webp') {
    await payload.updateGlobal({slug:'website',user,overrideAccess:false,data:{revision:website.revision,logo:brandAssets.horizontal}})
    changes++
  }
  if (changes && matched) {
    const updated=await draftSite(payload,user,undefined,false)
    const revision=await writeRelease(payload,user,Number(active.revision),checksum(updated))
    console.log('Updated the sample imagery and logo in release '+revision+'.')
  } else if(changes) {
    console.log('Updated the working copy. Existing unpublished edits require a publisher review in the admin dashboard.')
  } else {
    console.log('The sample asset paths are already current or have been customised.')
  }
} finally {await payload.destroy()}
process.exit(0)
