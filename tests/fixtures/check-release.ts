import assert from 'node:assert/strict'
import type pg from 'pg'
import {getPayload} from 'payload'
import config from '@payload-config'
import {checksum,draftSite,latestRelease,writeRelease} from '@/cms/store'

const payload = await getPayload({config})
try {
  const admin=await payload.login({collection:'users',data:{email:process.env.DEV_ADMIN_EMAIL!,password:process.env.DEV_ADMIN_PASSWORD!}})
  const editor=await payload.login({collection:'users',data:{email:'editor@example.test',password:process.env.DEV_ADMIN_PASSWORD!}})
  assert.ok(admin.user && editor.user)
  const user={...admin.user,collection:'users' as const}
  const original=await latestRelease(payload)
  assert.equal(original?.revision,1)
  assert.ok((original?.snapshot as {pages:unknown[]}).pages.length>=28)
  const page=(await payload.find({collection:'pages',where:{path:{equals:'/'}},user,overrideAccess:false})).docs[0]
  await payload.update({collection:'pages',id:page.id,data:{revision:page.revision,title:'Synthetic preview heading'},user,overrideAccess:false})
  const draft=await draftSite(payload,user)
  assert.equal(draft.pages.find(p=>p.path==='/')?.title,'Synthetic preview heading')
  assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
  const editorUser={...editor.user,collection:'users' as const}
  await assert.rejects(writeRelease(payload,editorUser,1,checksum(draft)),/permission/)
  assert.equal(await writeRelease(payload,user,1,checksum(draft)),2)
  assert.notEqual((await latestRelease(payload))?.checksum,original?.checksum)
  await assert.rejects(writeRelease(payload,user,1,checksum(draft)),/release changed/i)
  const giving=(await payload.find({collection:'giving-policy',limit:1,user,overrideAccess:false})).docs[0]
  await payload.update({collection:'giving-policy',id:giving.id,data:{oneTime:false},user,overrideAccess:false})
  assert.equal(await writeRelease(payload,user,2,String(original?.checksum),1),3)
  assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
  const savedGiving=await payload.findByID({collection:'giving-policy',id:giving.id,user,overrideAccess:false})
  assert.equal(savedGiving.oneTime,false)
} finally {
  const pool = (payload.db as unknown as {pool:pg.Pool}).pool
  await payload.destroy()
  await pool.end()
}
process.exit(0)
