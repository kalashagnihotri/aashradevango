import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import axe from 'axe-core'

const origin = new URL(process.env.APP_ORIGIN || 'http://127.0.0.1:3001')
assert.ok(['127.0.0.1','localhost','[::1]'].includes(origin.hostname))
assert.equal(process.env.LOCAL_DEMO,'true')

const layouts = {
  story:['/about','/mission','/care','/care/daily-living','/life','/support','/get-involved'],
  guide:['/admissions','/admissions/apply','/visit','/visit/request','/contact','/get-involved/volunteer','/get-involved/partnership','/donate','/donate/result','/transparency'],
  directory:['/gallery','/stories','/events','/faq','/sitemap'],
  document:['/privacy','/terms','/donation-policy','/accessibility','/safeguarding'],
}
const representative = ['/about','/admissions','/admissions/apply','/visit/request','/donate','/gallery','/privacy']
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/google-chrome'})
const captures = process.env.INTERIOR_CAPTURE_DIR
if (captures) await mkdir(captures,{recursive:true})

try {
  const page = await browser.newPage({reducedMotion:'reduce'})
  const brokenImages = []
  page.on('response',response => {
    if (response.request().resourceType() === 'image' && response.status() >= 400) brokenImages.push(response.url())
  })
  for (const width of [1440,768,320]) {
    await page.setViewportSize({width,height:900})
    for (const [layout,paths] of Object.entries(layouts)) {
      for (const path of paths) {
        const response = await page.goto(new URL(path,origin).href,{waitUntil:'domcontentloaded'})
        assert.equal(response.status(),200,`${path} at ${width}px`)
        await expect(page.locator('main h1'),`${path} at ${width}px`).toHaveCount(1)
        await expect(page.locator('main > .interior')).toHaveAttribute('data-interior-layout',layout)
        const breadcrumbs = page.getByRole('navigation',{name:'Breadcrumb'})
        await expect(breadcrumbs.getByRole('link',{name:'Home'})).toHaveAttribute('href','/')
        await expect(breadcrumbs.locator('[aria-current=page]')).not.toBeEmpty()
        const size = await page.evaluate(()=>({actual:document.documentElement.scrollWidth,viewport:innerWidth}))
        assert.ok(size.actual <= size.viewport,`${path} overflows at ${width}px (${size.actual}px)`)
        const misplacedFrames = await page.locator('main .photo-frame').evaluateAll((frames, checkCrops) => frames.flatMap(frame => {
          const image = frame.querySelector('img')
          const hero = frame.closest('.hero-figure')
          const detached = hero && getComputedStyle(hero, '::before').content !== 'none'
          const name = image?.getAttribute('src') ?? 'missing image'
          if (detached || !image) return [name]

          const original = frame.getAttribute('data-crop')
          const crops = checkCrops ? [original, 'landscape', 'portrait', 'square', 'natural'] : [original]
          const expectedRatio = { landscape: 1.5, portrait: .8, square: 1 }
          const failures = []
          for (const crop of new Set(crops)) {
            if (crop !== null) frame.dataset.crop = crop
            const bounds = frame.getBoundingClientRect()
            const photo = image.getBoundingClientRect()
            const border = getComputedStyle(frame)
            const edges = [
              [photo.top - bounds.top, border.borderTopWidth],
              [bounds.right - photo.right, border.borderRightWidth],
              [bounds.bottom - photo.bottom, border.borderBottomWidth],
              [photo.left - bounds.left, border.borderLeftWidth],
            ]
            const ratio = expectedRatio[crop]
            const wrongCrop = ratio && Math.abs(bounds.width / bounds.height - ratio) > .02
            if (wrongCrop || edges.some(([gap, width]) => parseFloat(width) <= 0 || Math.abs(gap - parseFloat(width)) > 1)) {
              failures.push(`${name} (${crop ?? 'default'})`)
            }
          }
          if (original === null) frame.removeAttribute('data-crop')
          else frame.dataset.crop = original
          return failures
        }), path === '/about' || path === '/gallery')
        assert.deepEqual(misplacedFrames, [], `${path} has images outside their frames at ${width}px`)

        if (representative.includes(path) && width !== 768) {
          await page.addScriptTag({content:axe.source})
          const violations = await page.evaluate(async () => {
            const result = await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
            return result.violations.map(issue=>issue.id)
          })
          assert.deepEqual(violations,[],`${path} at ${width}px has accessibility violations`)
          if (captures) {
            await page.locator('main img').evaluateAll(images=>{
              for (const image of images) image.loading = 'eager'
            })
            await expect.poll(()=>page.locator('main img').evaluateAll(images=>images.every(image=>image.complete && image.naturalWidth>0))).toBe(true)
            await page.screenshot({path:`${captures}/${path.slice(1).replaceAll('/','-')}-${width}.png`,fullPage:true})
          }
        }
      }
    }
  }
  assert.deepEqual(brokenImages,[])
  await page.goto(new URL('/admissions',origin).href)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused()
  const menu = page.locator('.mobile-menu > summary')
  await menu.focus()
  await page.keyboard.press('Enter')
  const mobile = page.getByRole('navigation',{name:'Mobile navigation'})
  await expect(mobile.getByRole('link',{name:'Admissions'})).toHaveAttribute('aria-current','page')
  await expect(mobile.getByRole('link',{name:'Support our work'})).toHaveAttribute('href','/support')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(mobile).toBeHidden()
  await page.goto(new URL('/care/daily-living',origin).href)
  await expect(page.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link').last()).toHaveAttribute('href','/care')
  await page.goto(new URL('/privacy',origin).href)
  const section = page.getByRole('navigation',{name:'On this page'}).getByRole('link').first()
  const anchor = await section.getAttribute('href')
  await section.click()
  assert.equal(new URL(page.url()).hash,anchor)
  await expect(page.locator(anchor)).toBeVisible()
  const unavailable = await page.goto(new URL('/qa-missing-public-page',origin).href)
  assert.equal(unavailable.status(),404)
  await expect(page.getByRole('heading',{name:'Page unavailable',exact:true})).toBeVisible()
  await page.getByRole('link',{name:'Browse all pages'}).click()
  await expect(page).toHaveURL(new URL('/sitemap',origin).href)
  console.log('Interior browser checks passed across 27 routes at desktop, tablet and phone widths, including image frame alignment, mobile keyboard navigation, breadcrumbs, section links and photograph loading.')
} finally {
  await browser.close()
}
