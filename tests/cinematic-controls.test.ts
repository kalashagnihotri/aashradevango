import assert from 'node:assert/strict'
import test from 'node:test'
import { readCinematicTemplate, renderCinematicPage } from '@/cms/studio-cinematic-render'
import { readStudioConfig } from '@/cms/studio-cinematic-data'
import { chapterKeys, photoKeys } from '@/cms/studio-cinematic-model'
import { defaultTheme } from '@/cms/types'
import { landingActions, landingNavigation } from '@/content/landing-site'
import { visualPreviewSite } from '@/cms/visual-preview'

const site = { pages:[], theme:defaultTheme, navigation:[] }

test('Explore shows only configured visible pages, in order, without directory titles', async () => {
  const template = await readCinematicTemplate()
  const html = renderCinematicPage(template, {
    navigation:[...landingNavigation,{href:'/about',label:'Hidden page'}], theme:defaultTheme,
    pages:[...landingNavigation.map(({href})=>({path:href})),{path:'/about',hidden:true}],
    cinematicStudio:{version:1,actions:landingActions},
  })
  const menu = html.match(/<nav class="explore-panel"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? ''
  assert.deepEqual([...menu.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([,href,label])=>({href,label})),landingNavigation)
  assert.doesNotMatch(menu, /<h[1-6]|<p|All pages|Get involved/)
  assert.deepEqual(new Set(visualPreviewSite.pages.map(page=>page.path)), new Set(landingNavigation.map(({href})=>href)))
  const actions = html.match(/<div class="actions">([\s\S]*?)<\/div>/)?.[1] ?? ''
  assert.deepEqual([...actions.matchAll(/href="([^"]+)"/g)].map(([,href])=>href).sort(),
    landingNavigation.filter(({href})=>href!=='/').map(({href})=>href).sort())
})

test('chapter overrides use fixed anchors and keep the final postcard in the sticky stage', async () => {
  const template = await readCinematicTemplate()
  const studio = readStudioConfig({
    version:1,
    chapters:Object.fromEntries(chapterKeys.map((key,i) => [key,{
      name:'Chapter ' + (i+1), eyebrow:'Test eyebrow', body:'Updated chapter copy.',
      heading:key === 'values' ? ['Respect.','Choice.','Kindness.'] : ['Test headline'],
      scrollScreens:key === 'participate' ? .75 : .5,
    }])),
  })
  const html = renderCinematicPage(template,{ ...site,cinematicStudio:studio })
  assert.deepEqual([...html.matchAll(/id="anchor-([a-z-]+)" style="--span:([\d.]+)"/g)].map(([,id,value]) => [id, +value]),
    chapterKeys.map(key => [key,key === 'participate' ? 1.25 : .5]))
  assert.equal((html.match(/Updated chapter copy\./g) ?? []).length,8)
  assert.match(html, /class="value-line">Kindness\.<\/span>/)
  assert.match(html, /"Chapter 8"/)
  assert.throws(() => readStudioConfig({version:1,chapters:{home:{scrollScreens:.25}}}))
})

test('slot overrides can swap bundled sources and metadata without changing each slot identity', async () => {
  const template = await readCinematicTemplate()
  const studio = readStudioConfig({version:1,photos:Object.fromEntries(photoKeys.map((key,i) => [
    key,{bundled:photoKeys[(i+1)%photoKeys.length],alt:'Photo '+key,caption:'Caption '+key,focus:{x:.25,y:.75}},
  ]))})
  const html = renderCinematicPage(template,{ ...site,cinematicStudio:studio })
  const camera = JSON.parse(html.match(/id="cinematic-camera" type="application\/json">([^<]+)/)![1])
  assert.deepEqual(camera.map((photo: {key:string}) => photo.key),photoKeys)
  assert.deepEqual(camera.map((photo: {src:string}) => photo.src),[...photoKeys.slice(1),photoKeys[0]].map(key=>'/cinematic/assets/'+key+'.webp'))
  assert.ok(camera.every((photo: {key:string;alt:string;caption:string;pos:string}) =>
    photo.alt === 'Photo '+photo.key && photo.caption.endsWith('Caption '+photo.key) && photo.pos === '25% 75%'))
  assert.match(html, /rel="preload" href="\/cinematic\/assets\/portrait\.webp"/)
  assert.match(html, /data-postcard href="\/cinematic\/assets\/hills\.webp"/)
  assert.match(html, /alt="Photo hands"/)
  const cleared = readStudioConfig({version:1,photos:{room:{alt:' ',caption:''}}})
  assert.equal(cleared.photos?.room?.alt,undefined)
  assert.equal(cleared.photos?.room?.caption,undefined)
})
