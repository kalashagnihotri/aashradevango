import assert from 'node:assert/strict'
import type pg from 'pg'
import {getPayload} from 'payload'
import sharp from 'sharp'
import config from '@payload-config'
import {checksum,draftSite,latestRelease,reviewRelease,writeRelease} from '@/cms/store'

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
  const about=(await payload.find({collection:'pages',where:{path:{equals:'/about'}},user,overrideAccess:false})).docs[0]
  const interiorSettings = {interiorLayout:'guide',contentsNavigation:'show',breadcrumbLabel:'Our foundation'} as const
  await payload.update({collection:'pages',id:about.id,data:{revision:about.revision,...interiorSettings},user,overrideAccess:false})
  const headerAction = {label:'Arrange a visit',href:'/visit'}
  const settings = await payload.findGlobal({slug:'website',user,overrideAccess:false})
  await payload.updateGlobal({
    slug:'website', user, overrideAccess:false, data:{
      revision:settings.revision,
      headerAction:{enabled:true,...headerAction},
      cinematicGallery:{count:1,cards:[{title:'A photograph for review',description:'An example caption.',photo:'room'}]},
      cinematicStudio:{version:1,chapters:{home:{heading:['Synthetic cinematic heading'],scrollScreens:2}},motion:{reelHandoff:'cut'}},
    },
  })
  const draft=await draftSite(payload,user)
  assert.equal(draft.cinematicGallery?.count,1)
  assert.deepEqual(draft.cinematicGallery?.cards.map(({title,description,photo}) => ({title,description,photo})),[
    {title:'A photograph for review',description:'An example caption.',photo:'room'},
  ])
  assert.equal(draft.pages.find(p=>p.path==='/')?.title,'Synthetic preview heading')
  const draftAbout = draft.pages.find(p=>p.path==='/about')
  for (const [key,value] of Object.entries(interiorSettings)) assert.equal(draftAbout?.[key as keyof typeof interiorSettings],value)
  assert.deepEqual(draft.headerAction,headerAction)
  assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
  const editorUser={...editor.user,collection:'users' as const}
  await assert.rejects(reviewRelease(payload,editorUser,1),/permission/)
  await assert.rejects(writeRelease(payload,editorUser,1,checksum(draft)),/permission/)
  const review = await reviewRelease(payload,user,1)
  assert.equal(review.checksum,checksum(draft))
  assert.equal(review.matchesLive,false)
  assert.ok(review.changes.some(change => change.publicPath === '/' && change.details?.includes('Heading')))
  assert.ok(review.changes.some(change => change.title === 'Homepage photo cards'))
  assert.ok(review.changes.some(change => change.title === 'Homepage chapters and transitions'))
  assert.ok(review.changes.some(change => change.publicPath === '/about' && change.details?.includes('Page layout')))
  assert.ok(review.changes.some(change => change.title === 'Header button'))

  await assert.rejects(payload.update({collection:'pages',id:page.id,data:{revision:page.revision,title:'Stale page heading'},user:editorUser,overrideAccess:false}),/stale/)
  const savedPage = await payload.findByID({collection:'pages',id:page.id,user,overrideAccess:false})
  await payload.update({collection:'pages',id:page.id,data:{revision:savedPage.revision,title:'Synthetic release heading'},user,overrideAccess:false})
  await assert.rejects(writeRelease(payload,user,1,review.checksum),/reviewed content changed/i)
  assert.equal((await latestRelease(payload))?.checksum,original?.checksum)

  const reviewedAgain = await reviewRelease(payload,user,1)
  const concurrent = await Promise.allSettled([writeRelease(payload,user,1,reviewedAgain.checksum),writeRelease(payload,user,1,reviewedAgain.checksum)])
  assert.equal(concurrent.filter(result => result.status === 'fulfilled' && result.value === 2).length,1)
  assert.equal(concurrent.filter(result => result.status === 'rejected' && result.reason?.status === 409).length,1)
  const published = await latestRelease(payload)
  assert.notEqual(published?.checksum,original?.checksum)
  assert.deepEqual((published?.snapshot as {cinematicGallery:unknown}).cinematicGallery,JSON.parse(JSON.stringify(draft.cinematicGallery)))
  await assert.rejects(writeRelease(payload,user,1,checksum(draft)),/release changed/i)
  const savedSettings = await payload.findGlobal({slug:'website',user,overrideAccess:false})
  await assert.rejects(payload.updateGlobal({slug:'website',user,overrideAccess:false,data:{revision:savedSettings.revision,theme:{accent:'#FFFFFF'}}}),/contrast/)
  assert.equal((await payload.findGlobal({slug:'website',user,overrideAccess:false})).revision,savedSettings.revision)
  const invalidNavigation = [{label:'Missing synthetic page',href:'/missing-synthetic-page'}]
  await payload.updateGlobal({slug:'website',user,overrideAccess:false,data:{revision:savedSettings.revision,navigation:invalidNavigation}})
  await assert.rejects(reviewRelease(payload,user,2),/matching page/)
  await assert.rejects(writeRelease(payload,user,2,reviewedAgain.checksum),/matching page/)
  assert.equal((await latestRelease(payload))?.checksum,published?.checksum)
  const giving=(await payload.find({collection:'giving-policy',limit:1,user,overrideAccess:false})).docs[0]
  await payload.update({collection:'giving-policy',id:giving.id,data:{oneTime:false},user,overrideAccess:false})
  const rollback = await reviewRelease(payload,user,2,1)
  assert.equal(rollback.checksum,original?.checksum)
  assert.ok(rollback.changes.some(change => change.title === 'Homepage photo cards' && change.status === 'Removed'))
  assert.equal(await writeRelease(payload,user,2,rollback.checksum,1),3)
  assert.equal((await latestRelease(payload))?.checksum,original?.checksum)
  await assert.rejects(draftSite(payload,user),/matching page/)
  const studioRollback = await reviewRelease(payload,user,3,2)
  assert.equal(studioRollback.checksum,published?.checksum)
  assert.equal(await writeRelease(payload,user,3,studioRollback.checksum,2),4)
  const savedGiving=await payload.findByID({collection:'giving-policy',id:giving.id,user,overrideAccess:false})
  assert.equal(savedGiving.oneTime,false)

  const data = await sharp({create:{width:64,height:48,channels:3,background:'#425849'}}).png().toBuffer()
  const media = await payload.create({collection:'media',user,overrideAccess:false,
    data:{alt:'Synthetic color sample',status:'approved',rights:'Synthetic test image',provenance:'illustration'},
    file:{name:'synthetic.png',data,size:data.length,mimetype:'image/png'},
  })
  const invalidSettings = await payload.findGlobal({slug:'website',user,overrideAccess:false})
  await payload.updateGlobal({slug:'website',user,overrideAccess:false,data:{
    revision:invalidSettings.revision,navigation:savedSettings.navigation,
    cinematicGallery:{count:1,cards:[{title:'Synthetic color sample',description:'Review test image.',asset:media.id}]},
  }})
  const aboutWithCrop = await payload.findByID({collection:'pages',id:about.id,user,overrideAccess:false})
  await payload.update({collection:'pages',id:about.id,user,overrideAccess:false,data:{revision:aboutWithCrop.revision,asset:media.id,imageCrop:'square'}})
  const photoPlacement = (await draftSite(payload,user)).pages.find(p=>p.path==='/about')
  assert.equal(photoPlacement?.imageCrop,'square')
  assert.equal(photoPlacement?.imageAlt,'Synthetic color sample')
  const withMedia = await reviewRelease(payload,user,4)
  assert.equal(withMedia.mediaCount,1)
  assert.match(withMedia.warnings[0]?.message,/1,200 pixels/)
  assert.equal(await writeRelease(payload,user,4,withMedia.checksum),5)
  const withoutMedia = await reviewRelease(payload,user,5,4)
  assert.equal(await writeRelease(payload,user,5,withoutMedia.checksum,4),6)
  const approvedRestore = await reviewRelease(payload,user,6,5)
  assert.equal(approvedRestore.checksum,withMedia.checksum)
  await payload.update({collection:'media',id:media.id,user,overrideAccess:false,data:{status:'withdrawn'}})
  await assert.rejects(reviewRelease(payload,user,6),/withdrawn/)
  await assert.rejects(reviewRelease(payload,user,6,5),/withdrawn/)
  await assert.rejects(writeRelease(payload,user,6,approvedRestore.checksum,5),/withdrawn/)
  assert.equal((await latestRelease(payload))?.revision,6)
} finally {
  const pool = (payload.db as unknown as {pool:pg.Pool}).pool
  await payload.destroy()
  await pool.end()
}
process.exit(0)
