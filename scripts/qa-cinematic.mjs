import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { applyGallery } from '../cinematic-homepage/scripts/gallery.mjs'

const origin = new URL(process.env.APP_ORIGIN || 'http://127.0.0.1:3001')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname))
const capture = process.env.CINEMATIC_CAPTURE_DIR
if (capture) await mkdir(capture, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome',
})
const ids = ['home', 'mission', 'memories', 'reel', 'home-life', 'values', 'roots', 'participate']

async function move(page, id, fraction) {
  await page.evaluate(([name, progress]) => {
    const marker = document.getElementById('anchor-' + name)
    const { top, height } = marker.getBoundingClientRect()
    window.scrollTo(0, window.scrollY + top + height * progress)
  }, [id, fraction])
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function image(page, name) {
  if (capture) await page.screenshot({ path: `${capture}/${name}.jpg`, quality: 84 })
}

async function inspectCard(page, trigger) {
  const label = await trigger.getAttribute('aria-label')
  const title = label?.replace(/^Open /, '') || (await trigger.textContent()).trim()
  await trigger.scrollIntoViewIfNeeded()
  const scrollBefore = await page.evaluate(() => scrollY)
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: title })
  await dialog.waitFor()
  assert.ok((await dialog.locator('#photo-card-description').textContent()).trim().length)
  await dialog.locator('img').evaluate(img => img.decode())
  const scrollAfter = await page.evaluate(() => scrollY)
  assert.ok(Math.abs(scrollAfter - scrollBefore) <= 2, `Opening a card preserves scroll (${scrollBefore} → ${scrollAfter})`)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await trigger.evaluate(el => {
    if (document.activeElement !== el) throw Error('Closing the dialog must restore focus to the card')
  })
}

async function checkReelSelection(page) {
  for (const direction of ['last', 'first']) {
    await move(page, 'reel', .715)
    const candidates = page.locator('.tile-action[data-gallery-index][tabindex="0"]')
    const button = direction === 'first' ? candidates.first() : candidates.last()
    const id = await button.getAttribute('data-gallery-index')
    const bounds = await button.boundingBox()
    const point = {x:(Math.max(bounds.x,0) + Math.min(bounds.x + bounds.width,1440))/2, y:bounds.y + bounds.height / 2}
    await page.mouse.move(point.x, point.y)
    assert.equal(await page.evaluate(({x,y}) => document.elementFromPoint(x,y)?.dataset.galleryIndex, point), id)
    await move(page, 'reel', .95)
    const tile = page.locator(`.tile:has([data-gallery-index="${id}"])`)
    const reelWidth = await tile.evaluate(el => el.getBoundingClientRect().width)
    assert.ok(reelWidth > 1000, 'The card under the pointer expands')
    await move(page, 'home-life', .06)
    assert.ok(await tile.isVisible())
    assert.equal(await page.locator('.tile:visible').count(), 1, 'The chosen photo carries into the next scene')
    await move(page, 'values', .04)
    assert.ok(await tile.isVisible(), 'The following dissolve starts from the chosen photo')
    await page.mouse.move(12, 12)
    await move(page, 'reel', .95)
    assert.ok(await tile.evaluate(el => el.getBoundingClientRect().width) > 1000, 'Reverse scrolling keeps the same selected photo')
  }
}

async function staffPage() {
  const page = await browser.newPage({ viewport:{width:1440,height:900}, colorScheme:'dark' })
  await page.goto(new URL('/admin/login?manual=1', origin).href, {waitUntil:'networkidle'})
  const toggle = page.getByRole('combobox',{name:'Admin theme'})
  await toggle.selectOption('dark')
  await page.locator('html[data-theme="dark"]').waitFor()
  await toggle.selectOption('light')
  await page.locator('html[data-theme="light"]').waitFor()
  await page.getByRole('img', {name:'Aashrayalaya Seva Foundation'}).evaluate(img => img.decode())
  await image(page, 'staff-login')
  await page.locator('input[name="email"]').fill(process.env.DEV_ADMIN_EMAIL)
  await page.locator('input[name="password"]').fill(process.env.DEV_ADMIN_PASSWORD)
  await page.locator('button[type="submit"]').click()
  await page.getByRole('heading', {name:'Dashboard',exact:true}).waitFor()
  await toggle.selectOption('light')
  await page.locator('html[data-theme="light"]').waitFor()
  return page
}

async function checkWebsiteEditor(mediaID) {
  const page = await staffPage()
  await page.locator('#website-workspace-title').waitFor()
  const toggle = page.getByRole('combobox',{name:'Admin theme'})
  await toggle.selectOption('dark')
  await page.locator('html[data-theme="dark"]').waitFor()
  await page.reload()
  await page.locator('html[data-theme="dark"]').waitFor()
  assert.equal(await toggle.inputValue(), 'dark')
  await image(page, 'staff-workspace-dark')
  await toggle.selectOption('light')
  await page.locator('html[data-theme="light"]').waitFor()
  const publish = page.getByRole('button', {name:'Review saved draft'})
  await page.keyboard.press('Tab')
  await publish.focus()
  await publish.evaluate(button => {
    const style = getComputedStyle(button)
    if (style.backgroundColor !== 'rgb(31, 74, 53)' || style.color !== 'rgb(255, 255, 255)' ||
        style.outlineStyle !== 'solid' || parseFloat(style.outlineWidth) < 2) {
      throw Error('The primary action needs a forest green background, white text and a visible focus ring')
    }
  })
  await image(page, 'staff-workspace')
  await page.setViewportSize({width:390,height:844})
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await image(page, 'staff-workspace-mobile')
  await page.setViewportSize({width:1440,height:900})
  const original = await page.evaluate(async () => (await (await fetch('/api/globals/website')).json()).cinematicGallery)
  async function saveGallery(cinematicGallery) {
    const status = await page.evaluate(async cinematicGallery => {
      const url = '/api/globals/website'
      const { revision } = await (await fetch(url)).json()
      return (await fetch(url, {
        method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({revision,cinematicGallery}),
      })).status
    }, cinematicGallery)
    assert.equal(status, 200)
  }
  await saveGallery({count:1,cards:[{title:'Saved QA photo',description:'Saved QA story.',photo:'hands',asset:mediaID}]})
  try {
    await page.goto(new URL('/admin/globals/website', origin).href, {waitUntil:'networkidle'})
    await page.getByRole('button', {name:'Homepage',exact:true}).click()
    const layout = page.getByRole('region', {name:'Homepage card layout'})
    await layout.getByText('1 of 1 cards shown', {exact:false}).waitFor()
    await layout.getByText('Needs an approved photo', {exact:false}).waitFor()
    await layout.locator('img').evaluate(img => img.decode())
    assert.match(await layout.locator('img').getAttribute('src'), /^\/api\/media\/file\//)
    await page.locator('#field-cinematicGallery__cards__0__title').fill('Unsaved QA title')
    await layout.getByText('1. Unsaved QA title', {exact:true}).waitFor()
    await layout.getByText('Pop-up text', {exact:true}).click()
    await layout.getByText('Saved QA story.', {exact:true}).waitFor()
    await page.getByLabel('Number of cards to show').selectOption('0')
    await layout.getByText('The collage and reel are hidden.').waitFor()
    await layout.getByText('Hidden by card count').waitFor()
    const previewButton = layout.getByRole('button', {name:'Preview saved homepage'})
    await previewButton.click()
    const dialog = page.getByRole('dialog', {name:'Homepage preview'})
    const preview = dialog.frameLocator('iframe')
    await preview.locator('html[data-gallery-size="1"]').waitFor()
    await dialog.getByRole('button', {name:'Phone'}).click()
    await preview.locator('html').evaluate(html => {
      if (html.ownerDocument.defaultView.innerWidth !== 390) throw Error('Phone preview needs the actual 390px viewport')
    })
    await preview.locator('#anchor-memories').evaluate(marker => {
      const {top,height} = marker.getBoundingClientRect()
      const win = marker.ownerDocument.defaultView
      win.scrollTo(0, win.scrollY + top + height * .64)
    })
    await preview.getByRole('button', {name:'Open Saved QA photo',exact:true}).waitFor()
    await image(page, 'staff-homepage-phone')
    await dialog.getByRole('button', {name:'Tablet'}).click()
    await preview.locator('html').evaluate(html => {
      if (html.ownerDocument.defaultView.innerWidth !== 768) throw Error('Tablet preview needs the actual 768px viewport')
    })
    await dialog.getByRole('button', {name:'Close'}).click()
    await dialog.waitFor({state:'hidden'})
    assert.equal(await previewButton.evaluate(button => document.activeElement === button), true)
    await page.getByRole('button', {name:'Navigation & footer',exact:true}).click()
    await page.getByText('Edit the homepage Explore menu, interior navigation, footer details and logo.', {exact:false}).waitFor()
    await page.getByRole('button', {name:'Appearance',exact:true}).click()
    await page.getByText('Motion level applies to the homepage and interior pages.', {exact:false}).waitFor()
    await page.setViewportSize({width:390,height:844})
    await page.getByRole('button', {name:'Homepage',exact:true}).click()
    await layout.getByText('The collage and reel are hidden.').waitFor()
    await layout.locator('img').evaluate(img => img.decode())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await image(page, 'staff-homepage-settings-mobile')
    const [savedResponse] = await Promise.all([
      page.waitForResponse(response => new URL(response.url()).pathname === '/api/globals/website' && response.request().method() === 'POST'),
      page.getByRole('button', {name:'Save',exact:true}).click(),
    ])
    assert.equal(savedResponse.status(), 200)
    const saved = await page.evaluate(async () => (await (await fetch('/api/globals/website')).json()).cinematicGallery)
    assert.equal(saved.count, 0)
    assert.equal(saved.cards[0].title, 'Unsaved QA title')
    await page.setViewportSize({width:1440,height:900})
    await page.getByRole('button', {name:'Navigation & footer',exact:true}).click()
    const navigation = page.getByRole('region', {name:'Navigation and footer preview'})
    await navigation.getByText('Our story', {exact:true}).first().waitFor()
    await navigation.getByText('Preview footer', {exact:true}).click()
    await page.getByLabel('Footer introduction').fill('QA footer before saving')
    await navigation.getByText('QA footer before saving', {exact:true}).waitFor()
    await image(page, 'settings-navigation-preview')
    await page.getByRole('button', {name:'Appearance',exact:true}).click()
    const appearance = page.getByRole('region', {name:'Appearance preview'})
    const hex = page.getByLabel('Links and button fill')
    await hex.fill('#ffffff')
    await appearance.getByText('1.00 to 1 · Too low', {exact:true}).waitFor()
    await page.getByLabel('Choose accent color').fill('#284866')
    assert.equal(await hex.inputValue(), '#284866')
    await appearance.getByText(/Button text/).waitFor()
    assert.equal(await appearance.locator('[data-pass="false"]').count(),0)
    await appearance.getByRole('button',{name:'Play motion sample'}).click()
    await appearance.locator('[data-play="true"]').waitFor()
    await image(page, 'settings-appearance-preview')
    const id = await page.evaluate(async () => {
      const result = await (await fetch('/api/pages?where[path][equals]=%2Fadmissions&depth=0')).json()
      return result.docs?.[0]?.id
    })
    assert.ok(id)
    await page.goto(new URL('/admin/collections/pages/' + id, origin).href, {waitUntil:'networkidle'})
    await page.getByRole('button', {name:'Page header',exact:true}).click()
    await page.locator('#field-title').waitFor()
    await page.getByRole('button', {name:'Page sections',exact:true}).click()
    await page.getByText('Arrange the sections below the header.', {exact:false}).waitFor()
    await page.getByRole('button', {name:'Page address & search',exact:true}).click()
    assert.equal(await page.locator('#field-path').inputValue(), '/admissions')
    await page.locator('#field-description').fill('QA search preview before saving')
    await page.getByRole('region', {name:'Search preview'}).getByText('QA search preview before saving').waitFor()
  } finally {
    await saveGallery({count:original?.count ?? null,cards:original?.cards ?? []})
    await page.close()
  }
  console.log('Website editor shows unsaved card edits and previews the saved homepage at the actual phone and tablet sizes')
}

async function checkUploadPreview() {
  const page = await staffPage()
  await page.goto(new URL('/admin/collections/media/create', origin).href)
  await page.locator('input[type="file"]').setInputFiles('cinematic-homepage/public/assets/portrait.webp')
  const preview = page.getByRole('region', {name:'Homepage crop preview'})
  await preview.waitFor()
  const frames = preview.locator('figure')
  assert.equal(await frames.count(), 3)
  await frames.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  assert.ok(await frames.locator('img').first().evaluate(image => image.src.startsWith('blob:')))
  const focalPicker = preview.getByRole('button', {name:'Set photo focal point'})
  await focalPicker.locator('img').evaluate(image => image.decode())
  const bounds = await focalPicker.boundingBox()
  await focalPicker.click({position:{x:Math.round(bounds.width * .75),y:Math.round(bounds.height / 2)}})
  await focalPicker.press('ArrowRight')
  await frames.locator('img').first().evaluate(el => {
    if (el.style.objectPosition !== '80% 50%') throw Error('The preview must update with the focal point field')
  })
  const frame = frames.first().locator('div')
  const desktopCrop = await frame.evaluate(el => el.style.aspectRatio)
  await preview.getByLabel('Screen',{exact:true}).selectOption('phone')
  assert.notEqual(await frame.evaluate(el => el.style.aspectRatio), desktopCrop)
  const phoneCrop = await frame.evaluate(el => el.style.aspectRatio)
  await preview.getByLabel('Preview card count').selectOption('8')
  assert.notEqual(await frame.evaluate(el => el.style.aspectRatio), phoneCrop)
  await preview.evaluate(el => el.scrollIntoView({ block:'center' }))
  await image(page, 'upload-crop-preview')
  await page.locator('#field-alt').fill('Local crop preview test photo')
  await Promise.all([
    page.waitForURL(url => /\/admin\/collections\/media\/\d+$/.test(url.pathname)),
    page.getByRole('button', {name:'Save',exact:true}).click(),
  ])
  const id = new URL(page.url()).pathname.split('/').at(-1)
  const savedFocalPoint = await page.evaluate(async id => {
    const response = await fetch('/api/media/' + id)
    if (!response.ok) throw Error('Could not read the saved media (' + response.status + ')')
    return (await response.json()).focalX
  }, id)
  assert.equal(savedFocalPoint, .8)
  await preview.waitFor()
  assert.ok((await frames.locator('img').first().getAttribute('src')).startsWith('/api/media/file/'))
  await frames.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await page.close()
  console.log('Media upload previews the unsaved file and responds to focal point, screen and count')
  return Number(id)
}

async function root(page, path = '/') {
  const response = await page.goto(new URL(path, origin).href)
  assert.equal(response.status(), 200)
  assert.match(await page.locator('h1').textContent(), /Everyone deserves/)
}

async function checkClosingLinks(page, width) {
  await page.goto('about:blank')
  await root(page, '/#participate')
  for (const [name, path] of [
    ['Explore volunteering','/get-involved/volunteer'],
    ['Admissions','/admissions'],
    ['Plan a visit','/visit'],
    ['Support our work','/support'],
  ]) {
    const link = page.locator('#participate').getByRole('link', {name})
    assert.equal(await link.getAttribute('href'), path)
    await Promise.all([page.waitForURL(url => url.pathname === path), link.click()])
    await page.locator('main h1').waitFor()
    await root(page, '/#participate')
  }
  await page.locator('#contact').scrollIntoViewIfNeeded()
  const footer = page.locator('footer#contact')
  assert.ok(await footer.evaluate(el => el.offsetHeight < innerHeight / 2), 'Footer stays under half the screen')
  assert.ok(await footer.evaluate(el => el.getBoundingClientRect().top >= document.querySelector('#stage').getBoundingClientRect().bottom - 1), 'Footer follows the story without covering it')
  await image(page, `footer-${width}`)
  const contact = footer.getByRole('link', {name:'Contact'})
  await contact.focus()
  await Promise.all([page.waitForURL(url => url.pathname === '/contact'), page.keyboard.press('Enter')])
}

try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } })
    await root(page)
    await page.locator('html.enhanced').waitFor()
    await page.locator('.tile img').first().evaluate(img => img.decode())
    const earlyImages = await page.evaluate(() => performance.getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname)
      .filter(path => path.startsWith('/cinematic/assets/')))
    assert.ok(earlyImages.includes('/cinematic/assets/hills.webp'))
    assert.ok(!earlyImages.some(path => /\/(hands|room|village)\.webp$/.test(path)), 'Later chapter photos should load as the visitor approaches')
    await page.close()
  }
  const fallback = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await fallback.route('**/cinematic/motion.js', route => route.abort())
  await root(fallback, '/#roots')
  const still = fallback.locator('#roots .fallback-background')
  await still.scrollIntoViewIfNeeded()
  await still.evaluate(img => img.decode())
  assert.ok(await still.isVisible())
  await fallback.close()

  for (const [width, height] of [[1440, 900], [1024, 600], [768, 1024], [390, 844], [360, 640]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => {
      if (response.status() >= 400 && ['image', 'script', 'stylesheet'].includes(response.request().resourceType())) {
        errors.push(new URL(response.url()).pathname + ' ' + response.status())
      }
    })
    await root(page)
    await page.locator('html.enhanced').waitFor()
    assert.equal(await page.locator('canvas').count(), 0)
    assert.equal(await page.locator('.tile').count(), 5)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.locator('.tile img').first().evaluate(img => img.decode())
    await image(page, `home-${width}`)
    await page.mouse.wheel(0, 120)
    await page.waitForFunction(() => scrollY >= 100)
    await move(page, 'home', 0)

    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.activeElement?.id === 'mission')
    assert.equal(new URL(page.url()).hash, '#mission')
    await page.locator('.tile img').evaluateAll(images => Promise.all(images.map(img => img.decode())))
    const frames = { memories: .63, reel: .33, values: .53 }
    for (const id of ids) {
      await move(page, id, frames[id] ?? .025)
      await page.waitForFunction(name => document.querySelector('.scene.active')?.id === name, id)
      assert.equal(await page.locator(`.rail a[href="#${id}"]`).getAttribute('aria-current'), 'location')
      if ((width === 1440 || width === 390) && id !== 'home') await image(page, `${id}-${width}`)
    }

    if (width <= 820) {
      const explore = page.locator('.explore')
      await explore.locator('summary').click()
      const menu = explore.getByRole('navigation', { name: 'Explore the site' })
      await menu.waitFor()
      assert.deepEqual(await menu.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))),
        ['/about','/care','/admissions','/get-involved'])
      await page.keyboard.press('Escape')
      assert.equal(await explore.evaluate(details => details.open), false)
    }

    if ([390, 1440].includes(width)) {
      const card = page.locator('.tile-action[data-gallery-index="0"]')
      await move(page, 'mission', .86)
      await inspectCard(page, card)
      await move(page, 'memories', .64)
      for (const trigger of await page.locator('.tile-action[data-gallery-index][tabindex="0"]').all()) {
        await inspectCard(page, trigger)
      }
      await move(page, 'memories', .79)
      await inspectCard(page, card)
      await move(page, 'reel', .33)
      await inspectCard(page, page.locator('.tile-action[data-gallery-index][tabindex="0"]').last())
      await move(page, 'participate', .08)
      await inspectCard(page, page.locator('.tile-action[aria-label="Open A sense of belonging"]'))
      await move(page, 'memories', .63)
      await card.click()
      await image(page, `gallery-dialog-${width}`)
      await page.keyboard.press('Escape')
    }

    if (width === 1440) await checkReelSelection(page)

    const geometry = () => page.locator('.tile:visible').evaluateAll(tiles =>
      tiles.map(tile => [tile.style.opacity, tile.style.transform, tile.style.width, tile.style.height]))
    await move(page, 'reel', .42)
    const forward = await geometry()
    await move(page, 'reel', .68)
    assert.notDeepEqual(await geometry(), forward)
    await move(page, 'reel', .42)
    assert.deepEqual(await geometry(), forward, 'Reverse scrolling retraces the same photo positions')
    for (const id of [...ids].reverse()) {
      await move(page, id, .025)
      await page.waitForFunction(name => document.querySelector('.scene.active')?.id === name, id)
    }

    await page.goto('about:blank')
    await root(page, '/#participate')
    await page.locator('#participate.active').waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('html.enhanced').waitFor({ state: 'detached' })
    assert.ok(await page.locator('#participate').evaluate(el => Math.abs(el.getBoundingClientRect().top) < 2))
    assert.equal(await page.locator('.scene[aria-hidden=true]').count(), 0)
    await inspectCard(page, page.locator('[data-postcard]'))
    await image(page, `reduced-${width}`)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.locator('#participate.active').waitFor()
    if (width === 390 || width === 1440) await checkClosingLinks(page,width)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(`${width}×${height}: forward/reverse motion, focus, deep link and reduced motion`)
  }

  for (const options of [{ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }, { viewport: { width: 320, height: 568 } }]) {
    const page = await browser.newPage(options)
    await root(page, '/#values')
    await page.locator('html.enhanced').waitFor({ state: 'detached' })
    assert.equal(await page.locator('#memories figure').count(), 4)
    assert.equal(await page.locator('.scene[aria-hidden=true]').count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (options.javaScriptEnabled === false) await checkClosingLinks(page,options.viewport.width)
    await page.close()
  }
  console.log('No-JavaScript and narrow-screen fallbacks')

  const base = await (await fetch(new URL('/cinematic/index.html', origin))).text()
  const imageNames = ['hills', 'portrait', 'hands', 'room', 'village']
  for (const width of [390, 1440]) {
    for (const size of [0, 1, 5, 8]) {
      const cards = Array.from({ length: size }, (_, i) => ({
        src: `/cinematic/assets/${imageNames[i % imageNames.length]}.webp`,
        title: `Photo ${i + 1}`,
        description: `Description for photo ${i + 1}.`,
        pos: 'center', origin: 'center',
      }))
      const page = await browser.newPage({ viewport: { width, height: 844 } })
      await page.route('**/card-layout-check', route => route.fulfill({
        contentType: 'text/html', body: applyGallery(base, cards),
      }))
      await root(page, '/card-layout-check#memories')
      await page.locator('html.enhanced').waitFor()
      if (size === 0) {
        assert.equal(await page.locator('#memories').isVisible(), false)
        assert.equal(await page.locator('#reel').isVisible(), false)
        await page.locator('#home-life.active').waitFor()
      } else {
        await move(page, 'memories', .65)
        assert.equal(await page.locator('.tile-action[data-gallery-index][tabindex="0"]').count(), size)
        for (const card of await page.locator('.tile-action[data-gallery-index][tabindex="0"]').all()) {
          await inspectCard(page, card)
        }
        await move(page, 'reel', .7)
        const lastCard = page.locator(`.tile-action[data-gallery-index="${size - 1}"]`)
        await inspectCard(page, lastCard)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.locator('html.enhanced').waitFor({ state: 'detached' })
        const staticCard = page.locator('#reel .gallery-card').first()
        await staticCard.scrollIntoViewIfNeeded()
        await inspectCard(page, staticCard)
      }
      await page.close()
    }
    console.log(`${width}px: 0, 1, 5 and 8 cards adapt and remain clickable`)
  }

  const legacy = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  for (const path of ['/design/journey', '/design/motion-lab']) {
    const response = await legacy.goto(new URL(path, origin).href)
    assert.equal(response.status(), 200)
    await legacy.locator('#shelter img').scrollIntoViewIfNeeded()
    await legacy.locator('#shelter img').evaluate(img => img.decode())
    assert.equal(await legacy.locator('canvas').count(), 0)
  }
  console.log('Legacy Journey and Motion Lab use the photographic Shelter')
  const mediaID = await checkUploadPreview()
  await checkWebsiteEditor(mediaID)
} finally {
  await browser.close()
}
