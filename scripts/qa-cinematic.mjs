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

async function root(page, path = '/') {
  const response = await page.goto(new URL(path, origin).href)
  assert.equal(response.status(), 200)
  assert.match(await page.locator('h1').textContent(), /Everyone deserves/)
}

try {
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
      await page.getByRole('button', { name: 'Menu' }).click()
      await page.getByRole('navigation', { name: 'Main navigation' }).waitFor()
      await page.keyboard.press('Escape')
      assert.equal(await page.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded'), 'false')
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
} finally {
  await browser.close()
}
