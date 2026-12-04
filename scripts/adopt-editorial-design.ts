import { createLocalReq, getPayload, type TypedUser } from 'payload'
import { checksum, draftSite, latestRelease, writeRelease } from '@/cms/store'
import config from '@payload-config'
import { pages } from '@/content/pages'
import { localDemo } from '@/operations/storage'

if (!localDemo()) throw Error('The editorial update is available for the loopback demo.')
const payload = await getPayload({config})
const targets = new Map([
  ['/',2], ['/care',1], ['/care/daily-living',1], ['/life',2], ['/support',1], ['/get-involved',1],
])

try {
  const login = await payload.login({collection:'users',data:{email:process.env.DEV_ADMIN_EMAIL!,password:process.env.DEV_ADMIN_PASSWORD!}})
  const user = {...login.user,collection:'users'} as TypedUser
  const active = await latestRelease(payload)
  if (!active) throw Error('Run the seed first.')
  const before = await draftSite(payload,user,undefined,false)
  const hasDraftEdits = checksum(before) !== active.checksum
  const transactionID = await payload.db.beginTransaction()
  if (!transactionID) throw Error('A PostgreSQL transaction is required.')
  const req = await createLocalReq({user,req:{transactionID}},payload)
  const skipped: string[] = []
  let changed = 0
  try {
    for (const proposed of pages) {
      const expected = targets.get(proposed.path)
      if (!expected) continue
      const saved = (await payload.find({collection:'pages',where:{path:{equals:proposed.path}},depth:0,limit:1,req,user,overrideAccess:false})).docs[0]
      if (!saved || saved.revision !== expected || saved.title !== proposed.title || saved.asset) {
        skipped.push(proposed.path)
        continue
      }
      const {path,...updated} = proposed
      await payload.update({collection:'pages',id:saved.id,data:{...updated,revision:saved.revision},req,user,overrideAccess:false})
      changed++
      console.info('Updated editorial layout for '+path)
    }
    await payload.db.commitTransaction(transactionID)
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    throw error
  }
  if (skipped.length) console.info('Existing or missing pages left for publisher review:',skipped.join(', '))
  if (changed && !hasDraftEdits) {
    const after = await draftSite(payload,user,undefined,false)
    console.info('Published local editorial revision '+await writeRelease(payload,user,Number(active.revision),checksum(after))+'.')
  } else if (changed) {
    console.info('The working copy contains unpublished edits. Review and release it from the staff dashboard.')
  }
} finally {
  await payload.destroy()
}
process.exit(0)
