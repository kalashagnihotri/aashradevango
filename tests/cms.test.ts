import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import pg from 'pg'
import {cleanPage,validateTheme} from '@/cms/validate'
import {canPublishWebsite,canRelease} from '@/cms/access'
import {hostedTestEditorEmail,hostedTestStudioOrigin,hostedTestStudioRequest} from '@/cms/hosted-test-studio'
import {defaultTheme} from '@/cms/types'
import {siteMapSections} from '@/content/site-map'
import {pages} from '@/content/pages'

test('the hosted test Studio only issues a session on its configured Vercel test host',()=>{
  const env={NODE_ENV:'production' as const,VERCEL_ENV:'production',AASHRAYALAYA_TEST_STUDIO_ORIGIN:'https://studio-test.vercel.app'}
  assert.equal(hostedTestStudioRequest(new Headers({host:'studio-test.vercel.app'}),env)?.origin,env.AASHRAYALAYA_TEST_STUDIO_ORIGIN)
  assert.equal(hostedTestStudioRequest(new Headers({host:'wrong.vercel.app'}),env),undefined)
  assert.equal(hostedTestStudioRequest(new Headers({host:'studio-test.vercel.app',origin:'https://different.example'}),env),undefined)
  assert.equal(hostedTestStudioOrigin({...env,VERCEL_ENV:'preview'}),undefined)
  assert.equal(hostedTestStudioOrigin({...env,LOCAL_DEMO:'true'}),undefined)
  assert.equal(hostedTestStudioOrigin({...env,AASHRAYALAYA_TEST_STUDIO_ORIGIN:'https://example.com'}),undefined)
})

test('test visitors can publish website releases only while the hosted workspace is enabled',()=>{
  const keys = ['VERCEL_ENV','LOCAL_DEMO','AASHRAYALAYA_TEST_STUDIO_ORIGIN'] as const
  const previous = keys.map(key=>process.env[key])
  try {
    process.env.VERCEL_ENV = 'production'
    process.env.LOCAL_DEMO = 'false'
    process.env.AASHRAYALAYA_TEST_STUDIO_ORIGIN = 'https://studio-test.vercel.app'
    const testVisitor = {email:hostedTestEditorEmail,role:'editor'}
    assert.equal(canPublishWebsite(testVisitor),true)
    assert.equal(canRelease(testVisitor),false)
    assert.equal(canPublishWebsite({email:'regular-editor@example.test',role:'editor'}),false)
    assert.equal(canPublishWebsite({...testVisitor,role:'admin'}),false)
    delete process.env.AASHRAYALAYA_TEST_STUDIO_ORIGIN
    assert.equal(canPublishWebsite(testVisitor),false)
    assert.equal(canPublishWebsite({role:'admin'}),true)
  } finally {
    keys.forEach((key,index)=>{
      const value = previous[index]
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    })
  }
})

test('the site directory lists every available page once and ignores stale links',()=>{
  const published = pages.filter(page=>page.path !== '/events')
  const sections = siteMapSections(published)
  const links = sections.filter(section=>section.kind === 'links').flatMap(section=>section.items?.map(item=>item.href) ?? [])
  assert.deepEqual(links.toSorted(),published.map(page=>page.path).filter(path=>path !== '/sitemap').toSorted())
  const admissions = sections.find(section=>section.items?.some(item=>item.href === '/admissions'))
  assert.ok(admissions?.items?.some(item=>item.href === '/admissions/apply'))
  assert.ok(pages.find(page=>page.path === '/sitemap')?.sections.some(section=>section.items?.some(item=>item.href === '/events')))
})

test('editorial validation rejects invalid links, disallowed fields and inaccessible colours',()=>{
  assert.throws(()=>cleanPage({path:'/api/file',title:'Example',intro:'Sample',sections:[]}),/lowercase public page/)
  assert.throws(()=>cleanPage({path:'/',title:'Example',intro:'Sample',sections:[{kind:'custom-script',title:'Invalid'}]}),/section type/)
  assert.throws(()=>cleanPage({path:'/',title:'Example',intro:'Sample',heroPrimary:{href:'javascript:alert(1)',label:'Invalid'},sections:[]}),/HTTPS/)
  assert.throws(()=>validateTheme({...defaultTheme,surface:'#FFFFFF',ink:'#EEEEEE'}),/contrast/)
})

test('fresh migration, seeded authentication, release revisions and independent policy', {timeout:55_000}, async () => {
  const original = new URL(process.env.DATABASE_URL!)
  assert.ok(['127.0.0.1','localhost','[::1]'].includes(original.hostname))
  assert.equal(process.env.LOCAL_DEMO,'true')
  const db='cms_test_'+randomUUID().replaceAll('-','')
  const temp=await mkdtemp(path.join(tmpdir(),'asf-cms-'))
  const client=new pg.Client({connectionString:new URL('/postgres',original).href})
  await client.connect()
  const env:NodeJS.ProcessEnv={...process.env,DATABASE_URL:new URL('/'+db,original).href,CMS_MEDIA_DIR:temp,NODE_ENV:'development',PAYLOAD_CONFIG_PATH:'src/payload.config.ts'}
  try {
    await client.query('CREATE DATABASE '+db)
    execFileSync(process.execPath,['--import','tsx','node_modules/payload/bin.js','migrate','--disable-transpile'],{env,stdio:'pipe',timeout:15000})
    execFileSync(process.execPath,['--import','tsx','scripts/seed.ts'],{env,stdio:'pipe',timeout:20000})
    execFileSync(process.execPath,['--import','tsx','tests/fixtures/check-release.ts'],{env,stdio:'pipe',timeout:20000})
  } finally {
    await client.query('DROP DATABASE IF EXISTS '+db)
    await client.end()
    await rm(temp,{recursive:true,force:true})
  }
})
