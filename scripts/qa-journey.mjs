import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import axe from 'axe-core'

const origin = new URL(process.env.JOURNEY_QA_ORIGIN || 'http://127.0.0.1:3001')
assert.ok(['127.0.0.1', 'localhost'].includes(origin.hostname))
const folder = process.env.JOURNEY_CAPTURE_DIR
if (folder) await mkdir(folder, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome',
})
const widths = [320, 375, 390, 768, 1024, 1440, 1920]

async function screenshot(page, name, fullPage = false) {
  if (folder) await page.screenshot({path: `${folder}/${name}.jpg`, fullPage, type: 'jpeg', quality: 87})
}

async function open(page, path = '/design/journey', waitForMotion = true) {
  const response = await page.goto(new URL(path, origin).href, {waitUntil:'domcontentloaded'})
  assert.equal(response.status(), 200, path)
  if (waitForMotion) await page.locator('.journey[data-motion="on"]').waitFor()
  else await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager'
    await Promise.all([document.fonts.ready, ...Array.from(document.images, image => image.decode())])
  })
}

async function audit(page) {
  await page.addScriptTag({content: axe.source})
  const issues = await page.evaluate(async () => (await window.axe.run({
    runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},
  })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]))
  assert.deepEqual(issues, [])
}

async function progress(page, section, fraction) {
  await section.evaluate((el, p) => {
    const top = scrollY + el.getBoundingClientRect().top
    scrollTo(0, Math.round(top + Math.max(0, el.offsetHeight - innerHeight) * p))
  }, fraction)
  if (await section.getAttribute('data-scene')) {
    await page.waitForFunction(([id, value]) => {
      const state = document.getElementById(id)?.dataset.progress
      return state !== undefined && Math.abs(Number(state) - value) < .025
    }, [await section.getAttribute('id'), fraction])
  } else {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  }
}

async function desktop(page) {
  assert.equal(await page.locator('canvas').count(), 0, 'The journey opens without a canvas')
  const words = page.locator('.journey-opening-title')
  const opening = page.locator('.journey-arrival')
  await audit(page)
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content')
  await page.keyboard.press('Enter')
  for (const p of [0, .25, .5, .75, 1]) {
    await progress(page, opening, p)
    await screenshot(page, `arrival-${p * 100}`)
  }
  assert.equal(await words.evaluate(el => Number(getComputedStyle(el).opacity)), 0)
  await progress(page, opening, 0)
  assert.equal(await words.evaluate(el => Number(getComputedStyle(el).opacity)), 1)

  for (const name of ['branch', 'collage']) {
    const section = page.locator('.atlas-' + name)
    await section.scrollIntoViewIfNeeded()
    await section.and(page.locator('[data-story="active"]')).waitFor()
    for (const p of [0, .25, .5, .75, 1]) {
      await progress(page, section, p)
      await screenshot(page, `${name}-${p * 100}`)
    }
    if (name === 'branch') {
      const offset = await section.locator('.atlas-rift-left').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41)
      assert.ok(offset < -400)
    }
    if (name === 'collage') {
      const scale = await section.locator('.atlas-primary').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a)
      assert.ok(scale > 1.5)
    }
    await progress(page, section, 0)
  }

  const portrait = page.getByRole('button', {name:/A moment in the sun/})
  await portrait.click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Close image')
  await screenshot(page, 'gallery-dialog')
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  assert.equal(await portrait.evaluate(el => el === document.activeElement), true)
  await portrait.click()
  await dialog.getByRole('button', {name:'Close image'}).click()
  await dialog.waitFor({state:'hidden'})
  assert.equal(await portrait.evaluate(el => el === document.activeElement), true)

  await page.locator('#shelter').scrollIntoViewIfNeeded()
  assert.ok(await page.locator('.atlas-world-poster').isVisible())
  assert.equal(await page.locator('canvas').count(), 0)
  await screenshot(page, 'shelter')
  await page.setViewportSize({width:768,height:900})
  await page.locator('.atlas-branch[data-story="active"]').waitFor({state:'detached'})
  assert.equal(await page.locator('.atlas-scene[data-story="active"]').count(), 0)
  await page.setViewportSize({width:1440,height:900})
  await page.locator('.atlas-branch[data-story="active"]').waitFor()
  await page.getByRole('button', {name:'Still view'}).click()
  await page.locator('.journey[data-motion="on"]').waitFor({state:'detached'})
  assert.equal(await page.locator('canvas').count(), 0)
  await page.getByRole('button', {name:'Still view'}).click()
  await page.locator('.journey[data-motion="on"]').waitFor()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('.journey[data-motion="on"]').waitFor({state:'detached'})
  assert.equal(await page.locator('canvas').count(), 0)
}

async function mobile(page) {
  await audit(page)
  await screenshot(page, 'mobile-390', true)
  assert.equal(await page.locator('canvas').count(), 0)
  const care = page.getByRole('button', {name:'Company when it matters'})
  await care.click()
  assert.equal(await care.getAttribute('aria-pressed'), 'true')
  await page.locator('#atlas-care-illustration img').getAttribute('alt')
    .then(alt => assert.match(alt, /tea/))
  const strip = page.locator('.atlas-field')
  await strip.scrollIntoViewIfNeeded()
  const touch = await page.context().newCDPSession(page)
  const field = await strip.boundingBox()
  const y = Math.round(field.y + 84)
  await touch.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:314,y}]})
  for (const x of [291,260,219,174,134,81]) {
    await touch.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x,y}]})
  }
  await touch.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]})
  await page.waitForFunction(() => document.querySelector('.atlas-field').scrollLeft > 30)
  await page.getByRole('button',{name:'Next image'}).click()
  await page.waitForFunction(() => document.querySelector('.atlas-field').scrollLeft > 450)
  assert.equal(await page.getByRole('button',{name:'Previous image'}).isEnabled(), true)
  await page.getByRole('button',{name:/Time in the garden/}).click()
  await page.getByRole('dialog').waitFor()
  await screenshot(page, 'mobile-dialog')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({state:'hidden'})
  await page.setViewportSize({width:844,height:390})
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),844)
  assert.equal(await page.locator('canvas').count(),0)
}

try {
  for (const width of widths) {
    const compact = width <= 390
    const page = await browser.newPage({viewport:{width,height:compact ? 844 : 900}, hasTouch:compact, isMobile:compact})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await open(page)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    if (width === 1440) await desktop(page)
    if (width === 390) await mobile(page)
    if ([320,768].includes(width)) await screenshot(page, `viewport-${width}`, true)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(`${width}px · readable layout and no horizontal overflow`)
  }

  for (const width of [390,1440]) {
    const still = await browser.newPage({viewport:{width,height:width === 390 ? 844 : 900},reducedMotion:'reduce'})
    await open(still, '/design/journey', false)
    assert.equal(await still.locator('.atlas-scene[data-story="active"],canvas').count(),0)
    await audit(still)
    await screenshot(still,`reduced-${width}`,true)
    await still.close()
  }

  const noJs = await browser.newContext({javaScriptEnabled:false})
  const page = await noJs.newPage()
  const response = await page.goto(new URL('/design/journey',origin).href)
  assert.equal(response.status(),200)
  assert.ok(await page.getByRole('heading',{name:'More than a roof.'}).isVisible())
  assert.ok(await page.getByRole('link',{name:'Explore admissions'}).isVisible())
  await noJs.close()

  const lab = await browser.newPage()
  await open(lab, '/design/motion-lab')
  assert.equal(await lab.locator('[data-scene]').count(), 3)
  await lab.close()
  console.log('Scene progress, reversal, resize, touch, focus, reduced motion, axe, no-JS and WebGL fallback passed.')
} finally {
  await browser.close()
}
