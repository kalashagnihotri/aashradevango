import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'

const origin = new URL(process.env.APP_ORIGIN || 'http://127.0.0.1:3001')
assert.ok(['127.0.0.1','localhost','[::1]'].includes(origin.hostname))
assert.equal(process.env.LOCAL_DEMO,'true')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/google-chrome'})
const captures = process.env.STUDIO_CAPTURE_DIR
if (captures) await mkdir(captures,{recursive:true})
const location = path => new URL(path,origin).href
const snapshot = (page,name) => captures ? page.screenshot({path:`${captures}/${name}.png`}) : undefined
const studioPath = '/admin/studio/cinematic'
const previewPath = '/cinematic/homepage?preview=1&studio=1'

try {
  const guest = await browser.newPage()
  assert.equal((await guest.request.get(location(previewPath))).status(),404)
  assert.ok([401,403].includes((await guest.request.get(location('/api/studio-homepage'))).status()))
  const publicBefore = await (await guest.request.get(location('/'))).text()
  const page = await browser.newPage({viewport:{width:1440,height:950}})
  page.setDefaultTimeout(12000)
  await page.goto(location('/admin/login?manual=1'),{waitUntil:'networkidle'})
  await page.locator('input[name=email]').fill(process.env.DEV_ADMIN_EMAIL)
  await page.locator('input[name=password]').fill(process.env.DEV_ADMIN_PASSWORD)
  await page.locator('button[type=submit]').click()
  await page.getByRole('heading',{name:'Dashboard',exact:true}).waitFor()
  await expect(page.getByRole('heading',{name:'Website overview'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Quick actions'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Recent activity'})).toBeVisible()
  await expect(page.getByRole('link',{name:/Draft changes/})).toHaveAttribute('href','#staff-publication')
  await expect(page.getByRole('link',{name:/Media awaiting review/})).toHaveAttribute('href',/collections\/media\?/)
  const traffic = page.getByRole('region', { name: 'Website traffic' })
  await expect(traffic).toBeVisible()
  const totals = async () => (await traffic.locator('dd').allTextContents()).map(value => Number(value.replaceAll(',', '')))
  const [visits, views] = await totals()
  for (const [path, visit] of [['/', true], ['/faq', false]]) {
    const recorded = guest.waitForResponse(response => response.url() === location('/api/site-traffic'))
    await guest.goto(location(path), { waitUntil: 'domcontentloaded' })
    const response = await recorded
    assert.equal(response.status(), 204)
    const event = response.request().postDataJSON()
    assert.equal(event.path, path)
    assert.equal(event.visit, visit)
  }
  await page.reload({ waitUntil: 'domcontentloaded' })
  assert.deepEqual(await totals(), [visits + 1, views + 2])
  await traffic.getByRole('link', { name: 'Last 30 days' }).click()
  await expect(traffic.getByRole('link', { name: 'Last 30 days' })).toHaveAttribute('aria-current', 'true')
  await traffic.getByText('Daily counts', { exact: true }).press('Enter')
  await expect(traffic.getByRole('table').getByRole('row')).toHaveCount(31)
  await traffic.getByText('Daily counts', { exact: true }).press('Enter')
  await snapshot(page,'admin-dashboard')
  const search = page.getByRole('dialog',{name:'Search admin'})
  await page.getByRole('button',{name:'Search admin'}).click()
  await search.getByRole('searchbox').fill('cinematic homepage')
  await expect(search.getByRole('link',{name:/Cinematic homepage/})).toHaveAttribute('href',studioPath)
  await page.keyboard.press('Escape')
  await expect(search).toBeHidden()
  await page.keyboard.press('Control+k')
  await expect(search.getByRole('searchbox')).toBeFocused()
  await page.keyboard.press('Escape')
  const api = suffix => page.evaluate(async suffix=>{
    const response = await fetch('/api/studio-homepage'+suffix)
    assertResponse(response)
    return response.json()
    function assertResponse(value) { if (!value.ok) throw Error('Studio endpoint ' + value.status) }
  },suffix)
  const original = await api('')
  const publicTitle = cinematicTitle(publicBefore)
  const editTest = 'Studio browser test · a place to belong'
  try {
    const response = await page.goto(location(studioPath),{waitUntil:'networkidle'})
    assert.equal(response.status(),200)
    await page.getByRole('heading',{name:'Cinematic homepage',exact:true}).waitFor()
    const frame = page.frameLocator('iframe[title="Actual homepage draft"]')
    await frame.locator('#home h1').waitFor()
    await expect(frame.locator('script[src="/site-traffic.js"]')).toHaveCount(0)
    const name = page.locator('[id="studio-home.heading"]')
    await name.fill(editTest)
    await expect(frame.locator('#home h1')).toHaveText(editTest,{timeout:10000})
    await expect.poll(async ()=>(await api('')).draft.studio.chapters?.home?.heading?.[0]).toBe(editTest)
    assert.equal(cinematicTitle(await (await guest.request.get(location('/'))).text()),publicTitle)
    const newer = await api('')
    const stale = await page.evaluate(async ({draft,revision})=>{
      const response = await fetch('/api/studio-homepage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({draft,revision})})
      return response.status
    },{draft:newer.draft,revision:original.revision})
    assert.equal(stale,409)
    await page.getByRole('button',{name:'Undo',exact:true}).click()
    await expect(frame.locator('#home h1')).not.toHaveText(editTest)
    await page.getByRole('button',{name:'Redo',exact:true}).click()
    await expect(frame.locator('#home h1')).toHaveText(editTest)
    await page.getByLabel('Screen',{exact:true}).selectOption('phone')
    await expect.poll(()=>frame.locator('html').evaluate(()=>window.innerWidth)).toBe(390)
    const headingSize = () => frame.locator('#home h1').evaluate(heading=>parseFloat(getComputedStyle(heading).fontSize))
    const phoneSize = await headingSize()
    await page.getByText('Headline size by screen',{exact:true}).click()
    await page.getByLabel('Apply headline size to',{exact:true}).selectOption('phone')
    await page.getByLabel('Headline size (%)',{exact:true}).fill('90')
    await expect.poll(async()=>Math.round((await headingSize())/phoneSize*100)).toBe(90)
    await page.getByRole('button',{name:'Use inherited headline size'}).click()
    await expect.poll(headingSize).toBe(phoneSize)
    const structure = page.getByRole('navigation',{name:'Homepage structure'})
    await page.getByText('Chapter timing',{exact:true}).click()
    await page.getByLabel('Scroll length (screens)').fill('2')
    await page.getByLabel('Scroll length (screens)').press('Tab')
    await expect(frame.locator('#anchor-home')).toHaveAttribute('style',/--span:2/)
    await expect.poll(async ()=>(await api('')).draft.studio.chapters.home.scrollScreens).toBe(2)
    await page.getByRole('button',{name:'Use original scroll length'}).click()
    await expect(frame.locator('#anchor-home')).toHaveAttribute('style',/--span:1.25/)
    await expect(page.getByRole('button',{name:'Change photograph'})).toBeHidden()
    await page.getByText('Chapter photograph',{exact:true}).click()
    await page.getByRole('button',{name:'Change photograph'}).click()
    await page.getByLabel('Bundled photographs').selectOption('village')
    await page.getByText('Photo description and caption',{exact:true}).click()
    await page.getByLabel('Image description',{exact:true}).fill('Opening valley illustration')
    await page.getByLabel('Photo caption',{exact:true}).fill('Test opening photograph caption')
    const camera = () => frame.locator('#cinematic-camera').evaluate(script=>JSON.parse(script.textContent))
    await expect.poll(async ()=>(await camera())[0]?.src).toBe('/cinematic/assets/village.webp')
    await expect.poll(async ()=>(await camera())[0]?.alt).toBe('Opening valley illustration')
    await expect.poll(async ()=>(await camera())[0]?.caption).toContain('Test opening photograph caption')
    await expect.poll(async ()=>(await api('')).draft.studio.photos?.hills?.bundled).toBe('village')
    await structure.getByRole('button',{name:/Get involved|The next chapter/}).click()
    const closingTiming = page.getByText('Chapter timing',{exact:true})
    if (!(await page.getByLabel('Scroll length (screens)').isVisible())) await closingTiming.click()
    await page.getByLabel('Scroll length (screens)').fill('.5')
    await page.getByLabel('Scroll length (screens)').press('Tab')
    await expect(page.getByLabel('Scroll length (screens)')).toHaveValue('1.25')
    await expect(frame.locator('#anchor-participate')).toHaveAttribute('style',/--span:1.25/)
    const chapters = ['home','mission','memories','reel','home-life','values','roots','participate']
    for (const [index,id] of [...chapters.entries(), ...[...chapters.entries()].reverse()]) {
      await frame.locator('#anchor-'+id).evaluate(marker=>{
        const view = marker.ownerDocument.defaultView
        const bounds = marker.getBoundingClientRect()
        view.scrollTo({top:view.scrollY+bounds.top+.12*bounds.height,behavior:'instant'})
      })
      await expect(frame.locator('#count')).toHaveText(String(index+1).padStart(2,'0')+' / 08')
    }
    await snapshot(page,'studio-chapter-and-photo-controls')
    await page.getByRole('navigation',{name:'Homepage structure'}).getByRole('button',{name:/A life in frames/}).click()
    await page.getByRole('button',{name:'Add card',exact:true}).click()
    await expect(page.getByRole('combobox',{name:'Select photo card'})).not.toHaveValue('')
    await page.getByLabel('Card title',{exact:true}).fill('Studio test reel photograph')
    await expect.poll(async ()=>(await api('')).draft.gallery.cards.at(-1)?.title).toBe('Studio test reel photograph')
    await page.getByRole('button',{name:'Change photograph'}).click()
    await page.getByRole('button',{name:'Upload a photograph'}).click()
    await page.getByLabel('Photo file').setInputFiles({
      name:'studio-browser.webp',mimeType:'image/webp',
      buffer:await readFile(new URL('../public/cinematic/assets/portrait.webp',import.meta.url)),
    })
    const localPhoto = page.getByRole('img',{name:'Selected file preview'})
    await expect(localPhoto).toBeVisible()
    await expect.poll(()=>localPhoto.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
    await page.getByLabel('Image description').fill('Studio browser fixture photograph')
    await page.getByRole('button',{name:'Upload and use in draft'}).click()
    await expect.poll(async ()=>(await api('')).draft.gallery.cards.at(-1)?.asset,{timeout:15000}).toBeGreaterThan(0)
    const asset = (await api('')).draft.gallery.cards.at(-1).asset
    await expect.poll(()=>frame.locator('#cinematic-gallery').evaluate(script=>JSON.parse(script.textContent).at(-1)?.alt)).toBe('Studio browser fixture photograph')
    const chooser = page.getByRole('combobox',{name:'Select photo card'})
    await chooser.selectOption({index:1})
    await page.getByLabel('Show this card',{exact:true}).uncheck()
    await page.getByLabel('Number of cards to show',{exact:true}).selectOption('4')
    await expect.poll(async ()=>(await api('')).draft.gallery.count).toBe(4)
    const mediaUsage = () => page.evaluate(async id=>{
      const response = await fetch(`/api/media/${id}/usage`)
      if (!response.ok) throw Error('Media usage returned '+response.status)
      return response.json()
    },asset)
    await expect.poll(async ()=>(await mediaUsage()).draft.some(placement=>!placement.hidden && placement.placement.includes('Studio test reel photograph'))).toBe(true)
    const timeline = page.getByRole('region',{name:'Animation timeline'})
    const timelineToggle = page.getByRole('button',{name:'Animation timeline',exact:true})
    await expect(timelineToggle).toHaveAttribute('aria-expanded','false')
    await expect(timeline).toBeHidden()
    await timelineToggle.click()
    await expect(timelineToggle).toHaveAttribute('aria-expanded','true')
    await timeline.getByLabel('Scene',{exact:true}).selectOption('reel')
    await timeline.getByRole('button',{name:'Preview next chapter'}).click()
    await expect(timeline.getByLabel('Scene',{exact:true})).toHaveValue('reel-handoff')
    await timeline.getByRole('button',{name:/100%/}).click()
    await expect(timeline.getByLabel('Progress')).toHaveValue('100')
    await snapshot(page,'studio-desktop-preview')
    await page.setViewportSize({width:390,height:844})
    await page.getByRole('navigation',{name:'Editor panels'}).getByRole('button',{name:'preview',exact:true}).click()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
    await snapshot(page,'studio-phone-editor')
    await page.setViewportSize({width:1440,height:950})
    await page.goto(location('/admin'),{waitUntil:'networkidle'})
    await page.getByRole('button',{name:'Review saved draft'}).click()
    await expect(page.locator('#staff-publication').getByRole('alert')).toContainText(/approv/i)
    const approve = await page.request.patch(location(`/api/media/${asset}`),{headers:{Origin:origin.origin},data:{status:'approved',rights:'Bundled photograph used in this isolated browser check.'}})
    assert.ok(approve.ok(),`Media approval returned ${approve.status()}`)
    await page.getByRole('button',{name:'Review saved draft'}).click()
    await page.getByRole('heading',{name:'Review saved website draft'}).waitFor()
    await snapshot(page,'studio-release-review')
    await page.getByRole('button',{name:'Publish reviewed site…'}).click()
    const confirmation = page.getByRole('dialog',{name:'Publish the reviewed website?'})
    await expect(confirmation.getByRole('button',{name:'Cancel'})).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(confirmation).toBeHidden()
    await page.getByRole('button',{name:'Publish reviewed site…'}).click()
    await confirmation.getByRole('button',{name:'Publish website'}).click()
    await expect.poll(async()=>cinematicTitle(await (await guest.request.get(location('/'))).text())).toBe(editTest)
    await expect.poll(async ()=>(await mediaUsage()).published.some(placement=>placement.placement.includes('Studio test reel photograph'))).toBe(true)
    await page.getByText('Release history',{exact:true}).click()
    await page.getByLabel('Earlier release',{exact:true}).selectOption(String(original.release))
    await page.getByRole('button',{name:'Review rollback'}).click()
    await page.getByRole('button',{name:'Restore release…'}).click()
    await page.getByRole('dialog').getByRole('button',{name:'Restore website'}).click()
    await expect.poll(async()=>cinematicTitle(await (await guest.request.get(location('/'))).text())).toBe(publicTitle)
    console.log('Studio browser checks passed: private preview, autosave, public isolation, revision conflict, undo and redo, phone width and typography, upload and live placement, reel timeline, responsive layout, approval gate, publication and rollback.')
  } catch (error) {
    await snapshot(page,'studio-browser-failure')
    throw error
  } finally {
    const latest = await api('')
    const response = await page.evaluate(async ({draft,revision})=>{
      const response = await fetch('/api/studio-homepage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({draft,revision})})
      return response.status
    },{draft:original.draft,revision:latest.revision})
    assert.equal(response,200)
  }
  await checkPages(page,guest)
  await checkPageVisibility(page,guest)
  await checkNavigationPreview(page,guest)
  await checkAppearance(page,guest)
  await checkIntakePreview(page)
  await page.close()
  await guest.close()
} finally { await browser.close() }

function cinematicTitle(html) {
  return html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]
}

async function checkPages(page,guest) {
  const videoCaption = 'Studio synthetic video'
  const videoTranscript = 'A plain green frame appears for one second.'
  const upload = await page.request.post(location('/api/media'),{
    headers:{Origin:origin.origin},
    multipart:{
      file:{name:'studio-video.mp4',mimeType:'video/mp4',buffer:await readFile(new URL('../tests/fixtures/studio-video.mp4',import.meta.url))},
      _payload:JSON.stringify({alt:videoCaption,caption:videoCaption,transcript:videoTranscript,provenance:'illustration',status:'pending'}),
    },
  })
  assert.ok(upload.ok(), `Video fixture upload returned ${upload.status()}`)
  const media = (await upload.json()).doc
  await page.goto(location('/admin/studio/pages'),{waitUntil:'networkidle'})
  const entry = page.getByRole('listitem').filter({has:page.getByText('/about',{exact:true})})
  await entry.getByRole('link').first().click()
  const id = new URL(page.url()).searchParams.get('page')
  assert.ok(id)
  const load = () => page.evaluate(async id=>{
    const result = await fetch(`/api/pages/${encodeURIComponent(id)}?depth=0`)
    if (!result.ok) throw Error('Could not read the page record (' + result.status + ')')
    return result.json()
  },id)
  const original = await load()
  assert.equal(typeof original.title,'string')
  const frame = page.frameLocator('iframe[title="Private website preview"]')
  const heading = 'An about-page heading from Studio'
  const publicHeading = cinematicTitle(await (await guest.request.get(location('/about'))).text())
  try {
    await expect(frame.locator('main h1')).toHaveText(original.title)
    await page.getByLabel('Page heading',{exact:true}).fill(heading)
    await expect(frame.locator('main h1')).toHaveText(heading)
    await expect.poll(async()=>(await load()).title).toBe(heading)
    await page.getByRole('button',{name:'Layout',exact:true}).click()
    await page.getByRole('combobox',{name:/Page layout/}).selectOption('document')
    await page.getByRole('combobox',{name:'On-this-page links'}).selectOption('show')
    await expect(frame.locator('[data-interior-layout=document]')).toBeVisible()
    await expect(frame.getByRole('navigation',{name:'On this page'})).toBeVisible()
    await page.getByRole('button',{name:'Advanced',exact:true}).click()
    await page.getByLabel('Short navigation label',{exact:true}).fill('Studio breadcrumb')
    const searchPreview = page.getByRole('region',{name:'Search preview'})
    await expect(searchPreview).toContainText('/about')
    await expect(searchPreview).toContainText(heading)
    await page.getByLabel('Search description',{exact:true}).fill('Private website search example.')
    await expect(searchPreview).toContainText('Private website search example.')
    await expect(frame.getByRole('navigation',{name:'Breadcrumb'})).toContainText('Studio breadcrumb')
    await expect.poll(async()=>{
      const {interiorLayout,contentsNavigation,breadcrumbLabel,description} = await load()
      return {interiorLayout,contentsNavigation,breadcrumbLabel,description}
    }).toEqual({interiorLayout:'document',contentsNavigation:'show',breadcrumbLabel:'Studio breadcrumb',description:'Private website search example.'})
    await page.getByRole('button',{name:'Content',exact:true}).click()
    await page.getByRole('button',{name:'Add section',exact:true}).click()
    await page.getByRole('dialog').getByRole('button',{name:/^Notice /}).click()
    await page.getByLabel('Section heading',{exact:true}).fill('Studio page section')
    await expect(frame.getByRole('heading',{name:'Studio page section'})).toBeVisible()
    await page.getByRole('button',{name:'Media',exact:true}).click()
    await page.getByText('Section video',{exact:true}).click()
    const picker = page.getByLabel('Media library video')
    await picker.selectOption(String(media.id))
    const video = frame.locator('video').filter({visible:true}).last()
    await expect(video).toHaveAttribute('src','/api/media/file/'+media.filename)
    assert.ok(await video.evaluate(player=>player.clientWidth === player.closest('figure').clientWidth))
    await expect(frame.getByText(videoCaption,{exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Interaction',exact:true}).click()
    await expect(frame.locator('[data-studio-mode=interact]')).toBeAttached()
    await frame.getByText('Video transcript',{exact:true}).click()
    await expect(frame.getByText(videoTranscript,{exact:true})).toBeVisible()
    const duration = await video.evaluate(async player=>{
      await player.play()
      player.pause()
      return player.duration
    })
    assert.ok(duration > 0)
    const savedVideo = async () => (await load()).sections.find(row=>row.title==='Studio page section')?.videoAsset ?? null
    await expect.poll(savedVideo,{timeout:10000}).toBe(media.id)
    await snapshot(page,'studio-section-video-preview')
    await picker.selectOption('')
    await expect(video).toHaveCount(0)
    await expect.poll(savedVideo,{timeout:10000}).toBe(null)
    await page.getByRole('button',{name:'Hide Studio page section'}).click()
    await expect(frame.getByRole('heading',{name:'Studio page section'})).toHaveCount(0)
    await page.getByRole('button',{name:'Undo',exact:true}).click()
    await expect(frame.getByRole('heading',{name:'Studio page section'})).toBeVisible()
    await expect.poll(async()=>(await load()).sections.some(row=>row.title==='Studio page section' && row.visible!==false)).toBe(true)
    const publicHtml = await (await guest.request.get(location('/about'))).text()
    assert.equal(cinematicTitle(publicHtml),publicHeading)
    assert.ok(!publicHtml.includes(media.filename))
    assert.ok([403,404].includes((await guest.request.get(location('/api/media/file/'+media.filename))).status()))
    assert.doesNotMatch(publicHtml,/Studio breadcrumb|Private website search example|data-interior-layout="document"/)
    await snapshot(page,'studio-interior-editor')
  } finally {
    const saved = await load()
    if (saved.revision !== original.revision) {
      const response = await page.request.patch(location(`/api/pages/${id}`),{headers:{Origin:origin.origin},data:{
        title:original.title,sections:original.sections,revision:saved.revision,
        interiorLayout:original.interiorLayout??null,contentsNavigation:original.contentsNavigation??null,
        breadcrumbLabel:original.breadcrumbLabel??null,description:original.description??null,
      }})
      assert.ok(response.ok(),`Page fixture restore returned ${response.status()}`)
    }
  }
  console.log('Interior editor browser checks passed: draft layout, section links, breadcrumb, saved heading, new section, visibility, undo and public isolation.')
}

async function checkNavigationPreview(page,guest) {
  await page.goto(location('/admin/globals/website'),{waitUntil:'networkidle'})
  await page.getByRole('button',{name:'Navigation & footer',exact:true}).click()
  const preview = page.getByRole('region',{name:'Navigation and footer preview'})
  const label = page.getByLabel('Button label',{exact:true})
  const destination = page.getByLabel('Button destination',{exact:true})
  await label.fill('Arrange a visit from Studio')
  await destination.fill('/visit')
  await expect(preview.getByText('Arrange a visit from Studio',{exact:true})).toBeVisible()
  await expect(preview.getByText('/visit',{exact:true}).filter({visible:true})).toBeVisible()
  await page.getByRole('checkbox',{name:'Show the header button'}).uncheck()
  await expect(preview.getByText('Arrange a visit from Studio',{exact:true})).toHaveCount(0)
  const publicPage = await guest.request.get(location('/about'))
  assert.doesNotMatch(await publicPage.text(),/Arrange a visit from Studio/)
  await page.reload()
  console.log('Navigation browser checks passed: unsaved header button label, destination and visibility preview without publication.')
}

async function checkPageVisibility(page, guest) {
  const path = '/admissions'
  const catalog = location('/admin/studio/pages')
  const record = () => page.getByRole('listitem').filter({ has: page.getByText(path, { exact: true }) })
  const publiclyAvailable = async () => (await guest.request.get(location(path))).status()
  const liveRevision = async () => {
    await page.goto(location('/admin'), { waitUntil: 'networkidle' })
    const label = await page.getByText(/^Live release \d+$/, { exact: true }).innerText()
    return Number(label.split(' ').at(-1))
  }
  const release = async (status) => {
    await page.goto(location('/admin'), { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Review saved draft' }).click()
    const review = page.getByRole('region', { name: 'Review saved website draft' })
    const summary = review.locator('details:not([open]) summary').filter({ hasText: 'Changes to the live website' })
    await review.waitFor()
    if (await summary.isVisible()) await summary.click()
    const item = review.getByRole('listitem').filter({ has: page.getByText(path, { exact: true }) })
    await expect(item.getByText(status, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Publish reviewed site…' }).click()
    await page.getByRole('dialog', { name: 'Publish the reviewed website?' }).getByRole('button', { name: 'Publish website' }).click()
    await expect.poll(publiclyAvailable).toBe(status === 'Hidden' ? 404 : 200)
  }

  assert.equal(await publiclyAvailable(), 200)
  const previous = await liveRevision()
  await page.goto(catalog, { waitUntil: 'networkidle' })
  await record().getByRole('link').first().click()
  const editor = page.url()
  const pageUrl = location('/api/pages/' + encodeURIComponent(new URL(editor).searchParams.get('page')))
  const visibility = page.getByRole('checkbox', { name: 'Hide from website' })
  const saved = page.getByText(/Saved · Revision/)
  const frame = page.frameLocator('iframe[title="Private website preview"]')
  const banner = frame.getByText(/Hidden in this draft/)
  await expect(visibility).not.toBeChecked()
  await expect(visibility).toBeEnabled()
  try {
    await visibility.press('Space')
    await expect(banner).toBeVisible()
    await expect(saved).toBeVisible()
    await expect(page.getByText('Hide on publish', { exact: true })).toBeVisible()
    assert.equal(await publiclyAvailable(), 200)
    await snapshot(page, 'page-visibility-desktop')
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await snapshot(page, 'page-visibility-phone')
    await page.setViewportSize({ width: 1440, height: 950 })

    await release('Hidden')
    const hiddenPage = await guest.request.get(location(path))
    assert.match(await hiddenPage.text(), /Page unavailable/)
    assert.equal((await guest.request.get(location(path + '?preview=1'))).status(), 404)
    assert.equal((await guest.request.get(location(path + '/apply'))).status(), 200)
    for (const route of ['/', '/about', '/sitemap']) {
      const html = await (await guest.request.get(location(route))).text()
      assert.doesNotMatch(html, /href="\/admissions"/)
      if (route === '/') assert.match(html, /\/cinematic\/motion\.js/)
    }
    assert.doesNotMatch(await (await guest.request.get(location('/sitemap.xml'))).text(), /\/admissions<\/loc>/)
    await page.goto(catalog, { waitUntil: 'networkidle' })
    await expect(record().getByText('Hidden', { exact: true })).toBeVisible()
    await expect(record().getByRole('link', { name: /^View live/ })).toHaveCount(0)
    await page.goto(editor, { waitUntil: 'networkidle' })
    await expect(banner).toBeVisible()
    await visibility.uncheck()
    await expect(banner).toHaveCount(0)
    await expect(saved).toBeVisible()
    await expect(page.getByText('Show on publish', { exact: true })).toBeVisible()
    assert.equal(await publiclyAvailable(), 404)
    await release('Shown')
    assert.match(await (await guest.request.get(location('/'))).text(), /href="\/admissions"/)
  } finally {
    const headers = { Origin: origin.origin }
    const response = await page.request.get(pageUrl, { headers })
    assert.ok(response.ok(), `Reading the page fixture returned ${response.status()}`)
    const { hidden, revision } = await response.json()
    if (hidden) assert.ok((await page.request.patch(pageUrl, { headers, data: { hidden: false, revision } })).ok())
    if (await publiclyAvailable() === 404) {
      const revision = await liveRevision()
      const endpoint = location('/api/site-release-action')
      const reviewed = await page.request.post(endpoint, { headers, data: { action: 'review-rollback', revision, source: previous } })
      assert.ok(reviewed.ok())
      const { checksum } = await reviewed.json()
      assert.ok((await page.request.post(endpoint, { headers, data: { action: 'rollback', revision, source: previous, checksum } })).ok())
    }
  }
  console.log('Page visibility browser checks passed: draft isolation, preview, hide and restore publication, navigation, and sitemap.')
}

async function checkAppearance(page,guest) {
  assert.equal((await guest.request.get(location('/about?preview=1&appearance=1'))).status(),404)
  await page.goto(location('/admin/globals/website'),{waitUntil:'networkidle'})
  await page.getByRole('button',{name:'Appearance',exact:true}).click()
  await page.getByText('Preview these settings on a website page',{exact:true}).click()
  await page.getByRole('combobox',{name:'Website page',exact:true}).selectOption('/about')
  const frame = page.frameLocator('iframe[title="Live website appearance"]')
  const shell = frame.locator('.foundation')
  await expect(shell).toBeVisible()
  const color = page.getByLabel('Choose accent color')
  const previous = await color.inputValue()
  await color.fill('#284866')
  await expect.poll(()=>shell.evaluate(element=>element.style.getPropertyValue('--action'))).toBe('#284866')
  await page.getByRole('combobox',{name:'Appearance preview screen'}).selectOption('phone')
  await expect.poll(()=>shell.evaluate(()=>window.innerWidth)).toBe(390)
  await snapshot(page,'studio-appearance-preview')
  await color.fill(previous)
  console.log('Appearance browser checks passed: authorized page, actual unsaved theme rendering and phone preview.')
}

async function checkIntakePreview(page) {
  await page.goto(location('/admin/globals/workflow-policy'),{waitUntil:'networkidle'})
  let submissions = 0
  const countPosts = request => {
    if (request.method()==='POST' && new URL(request.url()).pathname.startsWith('/api/intake/')) submissions++
  }
  page.on('request',countPosts)
  try {
    const preview = page.getByRole('region',{name:'Intake form preview'})
    await preview.getByRole('combobox',{name:'Intake form'}).selectOption('admission')
    await preview.getByRole('button',{name:'Open form preview'}).click()
    const dialog = page.getByRole('dialog',{name:/^Preview · Admission/})
    await dialog.getByLabel('Fictional profile').selectOption('Example Cedar')
    await dialog.getByLabel('Who is the example request for?').selectOption('Myself')
    await dialog.getByLabel('What would you like to discuss?').selectOption('Care and support')
    await dialog.getByRole('button',{name:'Review example'}).click()
    await dialog.getByRole('checkbox').check()
    await dialog.getByRole('button',{name:'Finish preview'}).click()
    await expect(dialog.getByRole('heading',{name:'Preview complete'})).toBeFocused()
    assert.equal(submissions,0)
    await snapshot(page,'studio-intake-preview')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  } finally { page.off('request',countPosts) }
  console.log('Intake form browser checks passed: existing admission steps and validation, preview-only completion and no submission.')
}
