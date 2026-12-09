import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { chromium } from '@playwright/test'
import pg from 'pg'

const origin = new URL(process.env.APP_ORIGIN)
const database = new URL(process.env.DATABASE_URL)
const loopback = new Set(['localhost', '127.0.0.1', '[::1]'])
assert.equal(process.env.LOCAL_DEMO, 'true', 'Run browser QA against the seeded local simulator')
assert.ok(loopback.has(origin.hostname) && loopback.has(database.hostname), 'Loopback app and database required')
assert.ok(['http:', 'https:'].includes(origin.protocol) && !origin.username && !origin.password)
assert.ok(process.env.DEV_ADMIN_EMAIL && process.env.DEV_ADMIN_PASSWORD, 'Local admin credentials required')

const publicRoutes = [
  '/', '/about', '/mission', '/care', '/care/daily-living', '/life', '/admissions',
  '/admissions/apply', '/visit', '/visit/request', '/support', '/donate', '/donate/result',
  '/get-involved', '/get-involved/volunteer', '/get-involved/partnership', '/stories', '/events',
  '/gallery', '/transparency', '/contact', '/faq', '/privacy', '/terms', '/donation-policy',
  '/accessibility', '/safeguarding', '/sitemap',
]
const widths = [320, 375, 390, 768, 1024, 1440, 1920]
const started = new Date()
const runId = started.toISOString().replaceAll(':', '-').replaceAll('.', '-')
const screenshotDir = path.join('docs', 'screenshots', runId)
const reportDir = path.join('.local', 'qa')
const reportPath = path.join(reportDir, runId + '.json')
const report = { started: started.toISOString(), origin: origin.origin, screenshots: [], checks: [], axe: [], issues: [] }
const publicLinks = new Set()
const externalRequests = new Set()
const giftKeys = new Set()
const intakeRefs = new Set()
const require = createRequire(import.meta.url)
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8')
let browser
let stopping = false
class BudgetExceeded extends Error {}

function message(error) {
  let value = String(error instanceof Error ? error.message : error)
  for (const secret of [process.env.DEV_ADMIN_PASSWORD, process.env.DEV_ADMIN_EMAIL, process.env.PAYLOAD_SECRET, process.env.DEMO_WEBHOOK_SECRET, process.env.DATABASE_URL]) {
    if (secret) value = value.replaceAll(secret, '[private]')
  }
  return value.replace(/(https?:\/\/[^\s?]+)\?[^\s)]+/g, '$1?[private]').slice(0, 900)
}

async function timed(task, ms, label) {
  let timer
  try {
    return await Promise.race([task, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new BudgetExceeded(label + ' exceeded ' + ms + ' ms')), ms)
    })])
  } finally {
    clearTimeout(timer)
  }
}

async function check(name, action, budget = 60_000, cleanup = false) {
  if (stopping && !cleanup) throw new Error('QA run stopped')
  const time = Date.now()
  try {
    const details = await timed(action(), budget, name)
    report.checks.push({ name, passed: true, ms: Date.now() - time, details })
    console.log('PASS', name)
  } catch (error) {
    const detail = message(error)
    report.checks.push({ name, passed: false, ms: Date.now() - time, detail })
    console.error('FAIL', name, detail)
    if (error instanceof BudgetExceeded && !cleanup) throw error
  }
}

async function context(options = {}) {
  const ctx = await browser.newContext({ baseURL: origin.origin, viewport: { width: 1440, height: 900 }, ...options })
  ctx.setDefaultTimeout(12_000)
  ctx.setDefaultNavigationTimeout(45_000)
  await ctx.route(/^https?:\/\//, async route => {
    const target = new URL(route.request().url())
    if (target.origin === origin.origin) return route.continue()
    externalRequests.add(target.origin)
    return route.abort('blockedbyclient')
  })
  ctx.on('page', page => {
    page.on('pageerror', error => report.issues.push({ page: new URL(page.url()).pathname, type: 'browser exception', detail: message(error) }))
    page.on('response', response => {
      if (response.status() >= 400 && ['font', 'image', 'stylesheet', 'script'].includes(response.request().resourceType())) {
        report.issues.push({ page: new URL(page.url()).pathname, type: 'asset response', status: response.status(), resource: new URL(response.url()).pathname })
      }
    })
  })
  return ctx
}

async function visit(page, pathname, expected = 200) {
  const response = await page.goto(pathname, { waitUntil: 'domcontentloaded' })
  assert.equal(response?.status(), expected, pathname + ' HTTP status')
  assert.equal(new URL(page.url()).origin, origin.origin)
  if (expected === 200) assert.equal(new URL(page.url()).pathname.replace(/\/$/, ''), new URL(pathname,origin).pathname.replace(/\/$/, ''), 'Unexpected redirect from ' + pathname)
}

async function assertLayout(page) {
  await page.evaluate(() => document.fonts.ready)
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }))
  assert.ok(dimensions.page <= dimensions.viewport + 1, 'Horizontal overflow of ' + (dimensions.page - dimensions.viewport) + 'px')
}

async function savedScreenshot(page, name, options = {}) {
  const filename = path.join(screenshotDir, name + '.png')
  await page.screenshot({ path: filename, timeout: 20_000, ...options })
  report.screenshots.push(filename)
}

async function audit(page, label) {
  await page.evaluate(axeSource)
  const result = await page.evaluate(async () => {
    const { violations, incomplete } = await globalThis.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] },
      resultTypes: ['violations', 'incomplete'],
    })
    return {
      version: globalThis.axe.version,
      violations: violations.map(rule => ({
        id: rule.id, impact: rule.impact, count: rule.nodes.length,
        targets: rule.nodes.slice(0, 8).map(node => node.target),
      })),
      incomplete: incomplete.map(rule => rule.id),
    }
  })
  report.axe.push({ label, ...result })
  assert.equal(result.violations.length, 0, 'axe violations: ' + result.violations.map(item => item.id + ' (' + item.count + ')').join(', '))
}

async function screenshotMatrix(page, pathname, surface) {
  for (const width of widths) {
    await check(surface + ' screenshot ' + width, async () => {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
      await visit(page, pathname)
      await page.locator('h1, main, [role="main"]').first().waitFor({ state: 'visible' })
      await page.evaluate(() => document.fonts.ready)
      await savedScreenshot(page, surface + '-' + width)
      if (surface === 'home' && [390, 1440].includes(width)) {
        // Load below-the-fold illustrations before saving a complete page.
        for (const image of await page.locator('main img[loading="lazy"]').all()) {
          await image.scrollIntoViewIfNeeded()
          await image.evaluate(node => node.decode())
        }
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        await savedScreenshot(page, surface + '-full-' + width, { fullPage: true })
      }
      await assertLayout(page)
      return { width, height: page.viewportSize().height }
    }, 75_000)
    if ([390, 1440].includes(width)) await check(surface + ' WCAG scan ' + width, () => audit(page, surface + ' ' + width))
  }
}

async function localStatus(request, pathname) {
  let destination = new URL(pathname, origin)
  for (let count = 0; count < 5; count++) {
    assert.equal(destination.origin, origin.origin, 'External redirect')
    const response = await request.get(destination.href, { maxRedirects: 0, timeout: 20_000 })
    const status = response.status()
    const location = response.headers().location
    await response.dispose()
    if (status >= 300 && status < 400 && location) destination = new URL(location, destination)
    else return status
  }
  throw new Error('Redirect chain too long')
}

async function routeChecks(page) {
  for (const pathname of publicRoutes) {
    await check('public ' + pathname, async () => {
      await visit(page, pathname)
      assert.equal(await page.locator('h1').count(), 1, 'Expected one H1')
      assert.ok(await page.locator('h1').isVisible())
      assert.match(await page.locator('html').getAttribute('lang') ?? '', /^en\b/i)
      assert.ok((await page.title()).trim().length > 0)
      const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href))
      for (const href of links) {
        const url = new URL(href, origin)
        if (url.origin === origin.origin) publicLinks.add(url.pathname)
      }
      return { links: links.length }
    })
  }
  await check('unknown public route', () => visit(page, '/qa-missing-page-fixture', 404))
  for (const href of [...publicLinks].sort()) {
    await check('link ' + href, async () => {
      assert.equal(await localStatus(page.request, href), 200, 'Destination status')
    })
  }
}

async function navigationChecks(page) {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/')
  await page.keyboard.press('Tab')
  const target = await page.evaluate(() => document.activeElement?.getAttribute('href'))
  assert.match(target ?? '', /^#.+/, 'First Tab should focus the skip link')
  await page.keyboard.press('Enter')
  assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest('main, [role="main"]'))), 'Skip link should focus main content')
  await visit(page, '/')
  let link = page.locator('header a[href="/admissions"]:visible, nav a[href="/admissions"]:visible').first()
  if (!await link.isVisible()) {
    const toggle = page.locator('header summary.menu-toggle').first()
    await toggle.focus()
    await page.keyboard.press('Enter')
    link = page.locator('header a[href="/admissions"]:visible, nav a[href="/admissions"]:visible').first()
  }
  await link.waitFor({state:'visible'})
  await link.focus()
  await Promise.all([page.waitForURL(url => url.pathname === '/admissions'), page.keyboard.press('Enter')])
  assert.match(await page.locator('h1').innerText(), /home|admission/i)
}

async function reducedMotion() {
  const ctx = await context({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  try {
    const page = await ctx.newPage()
    await visit(page, '/')
    const title = page.getByRole('heading', { name: /meaning of home/i })
    await title.scrollIntoViewIfNeeded()
    assert.ok(await title.isVisible())
    assert.ok(await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches))
    const running = await page.evaluate(() => document.getAnimations().filter(animation =>
      animation.playState === 'running' && animation.effect?.getTiming().iterations === Infinity,
    ).length)
    assert.equal(running, 0, 'A repeating animation is running with reduced motion')
    await savedScreenshot(page, 'reduced-motion-shelter-390')
  } finally { await ctx.close() }
}

async function editorialStoryboard() {
  const ctx = await context({reducedMotion:'no-preference'})
  try {
    const page = await ctx.newPage()
    await visit(page,'/')
    const chapters = await page.locator('main h2').allTextContents()
    const expected = [
      'The spirit of seva.','Care in everyday life.','The meaning of home.','Life, in good company.',
      'Finding the right home.','Free care is a shared effort.','The foundation, in the open.',
      'Growing old should never mean growing alone.',
    ]
    const positions = expected.map(title => chapters.indexOf(title))
    assert.ok(positions.every((position,i) => position >= 0 && (i === 0 || position > positions[i-1])))
    assert.equal(await page.locator('main .chapter-steps ol li').count(),3)
    assert.equal(await page.locator('main .editorial-mosaic img').count(),3)
    await page.locator('.editorial-mosaic').scrollIntoViewIfNeeded()
    for (const image of await page.locator('.editorial-mosaic img').all()) {
      await image.evaluate(node=>node.decode())
    }
    await page.locator('main .editorial-mosaic').screenshot({path:path.join(screenshotDir,'life-gallery.png')})
    report.screenshots.push(path.join(screenshotDir,'life-gallery.png'))
    await page.getByRole('button',{name:'Reduce motion',exact:true}).click()
    assert.equal(await page.getByRole('button',{name:'Reduce motion',exact:true}).getAttribute('aria-pressed'),'true')
    await visit(page,'/care/daily-living')
    const crumb = page.getByRole('navigation',{name:'Breadcrumb'})
    assert.ok(await crumb.getByRole('link',{name:/care/i}).isVisible())
    await visit(page,'/')
    await page.waitForFunction(()=>localStorage.getItem('aashrayalaya-motion')==='still')
    await page.locator('.shelter-image-frame').scrollIntoViewIfNeeded()
    assert.equal(await page.locator('.shelter-image-frame canvas').count(),0)
    await page.getByRole('button',{name:'Reduce motion',exact:true}).click()
    assert.equal(await page.getByRole('button',{name:'Reduce motion',exact:true}).getAttribute('aria-pressed'),'false')
  } finally { await ctx.close() }
}

async function desktopShelter() {
  const ctx = await context({reducedMotion:'no-preference'})
  try {
    const page = await ctx.newPage()
    await visit(page,'/')
    const imageFrame = page.locator('.shelter-image-frame')
    assert.equal(await imageFrame.locator('canvas').count(),0)
    await imageFrame.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.shelter-image-frame')?.getAttribute('data-ready') === 'true')
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.shelter-image-frame img')).transform !== 'none')
    assert.equal(await imageFrame.locator('canvas').count(),0)
    await savedScreenshot(page,'shelter-desktop-image-motion')
    await page.getByRole('button',{name:'Use still illustration'}).click()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.shelter-image-frame img')).transform === 'none')
    assert.ok(await imageFrame.locator('img').isVisible())
  } finally { await ctx.close() }
}

async function shelterWithoutWebGL() {
  const ctx = await context({reducedMotion:'no-preference'})
  try {
    await ctx.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type,...args) {
        if (type.startsWith('webgl')) return null
        return original.call(this,type,...args)
      }
    })
    const page = await ctx.newPage()
    await visit(page,'/')
    const imageFrame = page.locator('.shelter-image-frame')
    await imageFrame.scrollIntoViewIfNeeded()
    assert.ok(await imageFrame.locator('img').isVisible())
    assert.equal(await imageFrame.locator('canvas').count(),0)
    assert.ok(await page.getByRole('heading',{name:'Shelter is more than a roof.'}).isVisible())
  } finally { await ctx.close() }
}

async function compareHomepage() {
  const ctx = await context({reducedMotion:'reduce'})
  try {
    const page = await ctx.newPage()
    for (const width of [1440,390]) {
      await page.setViewportSize({width,height:width===390?844:900})
      await visit(page,'/')
      await page.locator('.hero-figure img').evaluate(async image => {
        image.parentElement.querySelector('source')?.remove()
        image.removeAttribute('srcset')
        image.src='/assets/aashrayalaya/homepage/foothills-699.webp'
        await image.decode()
      })
      await page.addStyleTag({content:'.home-intro .intro-grid{grid-template-columns:1fr;gap:1.65rem}.home-intro .hero-copy h1{font-size:clamp(4.1rem,6.4vw,7.2rem)}.home-intro .hero-copy h1 br{display:none}.home-intro .hero-figure .photo-frame{aspect-ratio:3;max-height:320px;border-radius:4px}.home-intro .hero-figure:before{display:none}@media(max-width:760px){.home-intro .hero-figure .photo-frame{aspect-ratio:2}}'})
      await savedScreenshot(page,'comparison-landscape-'+width)
    }
  } finally { await ctx.close() }
}

async function noJavaScript() {
  const ctx = await context({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  try {
    const page = await ctx.newPage()
    await visit(page, '/')
    assert.ok(await page.getByRole('heading', { level: 1, name: /place to belong/i }).isVisible())
    await page.locator('main a[href="/admissions"]:visible').first().click()
    assert.equal(new URL(page.url()).pathname, '/admissions')
    assert.ok(await page.getByRole('heading', { level: 1 }).isVisible())
  } finally { await ctx.close() }
}

async function giving(page) {
  await visit(page, '/donate')
  const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Review test gift' }) })
  const key = await form.locator('input[name="key"]').inputValue()
  assert.match(key, /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i)
  giftKeys.add(key)
  await form.getByLabel('Demo supporter').selectOption({ label: 'Demo supporter B' })
  await form.getByLabel('Amount in rupees').fill('251')
  await form.getByLabel('Frequency').selectOption('once')
  await form.getByLabel(/domestic Indian source/i).check()
  await form.getByLabel(/authorise this simulated order/i).check()
  await Promise.all([page.waitForURL(url => url.pathname === '/donate/result'), form.getByRole('button', { name: 'Review test gift' }).click()])
  assert.ok(await page.getByRole('heading', { name: 'Review your test gift' }).isVisible())
  await page.getByRole('button', { name: 'Simulate success' }).click()
  await page.getByRole('heading', { name: 'Test gift acknowledgement' }).waitFor()
  await page.getByRole('link', { name: 'Download acknowledgement' }).waitFor()
  const receipt = await page.request.get('/api/sandbox/receipt', { maxRedirects: 0 })
  try {
    assert.equal(receipt.status(), 200)
    assert.match(receipt.headers()['cache-control'] ?? '', /no-store/i)
    assert.match(await receipt.text(), /Amount INR 251\b/)
  } finally { await receipt.dispose() }
  await savedScreenshot(page, 'synthetic-test-gift')
  const anonymous = await context()
  try {
    assert.equal(await localStatus(anonymous.request, '/api/sandbox/receipt'), 404)
    const other = await anonymous.newPage()
    await visit(other, '/donate/result')
    assert.ok(await other.getByRole('heading', { name: 'Giving details unavailable' }).isVisible())
  } finally { await anonymous.close() }
}

async function cleanGiftFixtures() {
  if (giftKeys.size === 0) return
  const client = new pg.Client({ connectionString: database.href, connectionTimeoutMillis: 5_000, statement_timeout: 8_000 })
  await client.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query('SELECT id FROM sandbox.gifts WHERE request_key=ANY($1::uuid[]) FOR UPDATE', [[...giftKeys]])
    const ids = rows.map(row => row.id)
    await client.query('DELETE FROM sandbox.events WHERE gift=ANY($1::uuid[])', [ids])
    await client.query('DELETE FROM sandbox.provider WHERE gift=ANY($1::uuid[])', [ids])
    await client.query('DELETE FROM sandbox.gifts WHERE id=ANY($1::uuid[])', [ids])
    await client.query('COMMIT')
    return { removed: ids.length }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally { await client.end() }
}

async function intake(page) {
  await visit(page, '/admissions/apply')
  await page.getByLabel('Fictional profile').selectOption('Example Cedar')
  await page.getByLabel('Who is the example request for?').selectOption('Myself')
  await page.getByLabel('What would you like to discuss?').selectOption('The application process')
  await page.getByRole('button', {name:'Review example'}).click()
  await page.getByLabel(/save this fictional example/).check()
  await page.getByRole('button', {name:'Send example request'}).click()
  const receipt = page.getByRole('status').filter({hasText:'Example received'})
  await receipt.waitFor()
  const code = await receipt.locator('strong').innerText()
  assert.ok(code)
  intakeRefs.add(code)
  await savedScreenshot(page,'synthetic-admission')
  const ctx = await context()
  try {
    const login = await ctx.request.post('/api/users/login', {data:{email:'operations@example.test',password:process.env.DEV_ADMIN_PASSWORD}})
    assert.equal(login.status(),200)
    const list = await ctx.request.get('/api/admission-requests?where[reference][equals]=' + encodeURIComponent(code), {headers:{Origin:origin.origin}})
    assert.equal(list.status(),200)
    const entry = (await list.json()).docs[0]
    assert.equal(entry.reference,code)
    const staff = await ctx.newPage()
    await visit(staff,'/admin/collections/admission-requests/'+entry.id)
    await staff.getByRole('heading',{name:'History',exact:true}).waitFor()
    await savedScreenshot(staff,'operations-case')
    const denied = await page.request.get('/api/admission-requests?where[reference][equals]=' + encodeURIComponent(code))
    assert.ok([401,403].includes(denied.status()))
  } finally { await ctx.close() }
}

async function cleanIntake() {
  if (!intakeRefs.size) return
  const client = new pg.Client({connectionString:database.href,connectionTimeoutMillis:5_000})
  await client.connect()
  try {
    await client.query('BEGIN')
    for (const table of ['workflow_outbox','case_history','admission_requests']) {
      await client.query('DELETE FROM ' + table + ' WHERE reference=ANY($1::text[])',[[...intakeRefs]])
    }
    await client.query('COMMIT')
  } catch(error) {
    await client.query('ROLLBACK')
    throw error
  } finally { await client.end() }
}

async function editorPreview(ctx) {
  const anonymous = await context()
  try { assert.equal(await localStatus(anonymous.request,'/?preview=1'),404) }
  finally { await anonymous.close() }
  const page = await ctx.newPage()
  try {
    await visit(page,'/?preview=1')
    assert.ok(await page.getByText(/Private draft preview/).isVisible())
    assert.match(await page.getByRole('heading',{level:1}).innerText(),/place\s+to belong/i)
    const download = await ctx.request.get('/api/sandbox/report',{headers:{Origin:origin.origin}})
    assert.equal(download.status(),200)
    await savedScreenshot(page,'private-editor-preview')
    const editor = await context()
    try {
      const login = await editor.request.post('/api/users/login', {data:{email:'editor@example.test',password:process.env.DEV_ADMIN_PASSWORD}})
      assert.equal(login.status(),200)
      const record = await editor.request.get('/api/pages?where[path][equals]=%2F',{headers:{Origin:origin.origin}})
      assert.equal(record.status(),200)
      const home = (await record.json()).docs[0]
      const work = await editor.newPage()
      await visit(work,'/admin/collections/pages/'+home.id)
      const toggle = work.locator('#live-preview-toggler')
      await toggle.waitFor({state:'visible'})
      if (!(await toggle.getAttribute('aria-label'))?.startsWith('Exit')) await toggle.click()
      const frame = work.frameLocator('iframe')
      await frame.getByText(/private draft preview/i).waitFor({state:'visible'})
      await work.locator('#field-title').fill('Temporary editor-only headline')
      await frame.getByRole('heading',{name:'Temporary editor-only headline',exact:true}).waitFor({state:'visible'})
      await savedScreenshot(work,'editor-responsive-preview')
      await visit(work,'/')
      assert.match(await work.getByRole('heading',{level:1}).innerText(),/place\s+to belong/i)
    } finally { await editor.close() }
  } finally { await page.close() }
}

async function suite() {
  browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, timeout: 30_000, args: ['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader'] })
  report.browser = await browser.version()
  const publicCtx = await context()
  const page = await publicCtx.newPage()
  await routeChecks(page)
  await screenshotMatrix(page, '/', 'home')
  await screenshotMatrix(page, '/admissions', 'admissions')
  await check('mobile keyboard skip link and admission navigation', () => navigationChecks(page))
  await check('reduced-motion shelter', reducedMotion)
  await check('homepage chapters, nested breadcrumbs and persisted motion control', editorialStoryboard)
  await check('desktop shelter and manual fallback', desktopShelter)
  await check('image-based Shelter and readable story without WebGL', shelterWithoutWebGL)
  await check('landscape composition comparison', compareHomepage)
  await check('synthetic intake and private staff case', () => intake(page), 90_000)
  await check('no-JavaScript information journey', noJavaScript)
  await check('donation form WCAG scan', async () => {
    await visit(page, '/donate')
    await audit(page, 'giving form')
  })
  await check('domestic synthetic gift and private acknowledgement', () => giving(page), 90_000)
  await publicCtx.close()
  const adminCtx = await context()
  const admin = await adminCtx.newPage()
  await check('admin login WCAG scan', async () => {
    await visit(admin, '/admin/login')
    await audit(admin, 'admin login')
  })
  let authenticated = false
  await check('admin sign-in', async () => {
    await visit(admin, '/admin/login')
    await admin.locator('input[name="email"], input[type="email"]').first().fill(process.env.DEV_ADMIN_EMAIL)
    await admin.locator('input[type="password"]').fill(process.env.DEV_ADMIN_PASSWORD)
    await Promise.all([
      admin.waitForURL(url => /^\/admin\/?$/.test(url.pathname)),
      admin.getByRole('button', { name: /log in|login|sign in/i }).click(),
    ])
    authenticated = true
  })
  if (authenticated) {
    await screenshotMatrix(admin, '/admin', 'admin')
    await check('private editor preview and authorized finance export', () => editorPreview(adminCtx))
  }
  else report.issues.push({ page: '/admin', type: 'screenshot matrix blocked by sign-in failure', widths })
  await adminCtx.close()
}

await mkdir(screenshotDir, { recursive: true })
await mkdir(reportDir, { recursive: true, mode: 0o700 })
try {
  await timed(suite(), 15 * 60_000, 'Browser QA run')
} catch (error) {
  stopping = true
  report.issues.push({ type: 'suite failure', detail: message(error) })
} finally {
  if (browser) await check('close test browser', () => browser.close(), 20_000, true)
  await check('remove run-owned payment fixtures', cleanGiftFixtures, 30_000, true)
  await check('remove run-owned intake fixtures', cleanIntake, 30_000, true)
  for (const host of externalRequests) report.issues.push({ type: 'external browser request blocked', origin: host })
  report.finished = new Date().toISOString()
  await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', { mode: 0o600 })
  const failures = report.checks.filter(test => !test.passed)
  console.log(report.checks.length + ' checks, ' + failures.length + ' failed, ' + report.issues.length + ' additional issues. Evidence: ' + reportPath)
  if (failures.length || report.issues.length) process.exitCode = 1
}
