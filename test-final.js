import { chromium, webkit } from 'playwright-core'
import http from 'node:http'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const apple = process.argv.includes('webkit'),
  mobile = apple || process.argv.includes('android')
const live = process.env.SAKURA_URL
const browser = apple
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE })
  : await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist'] })
const local = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(readFileSync('index.html'))
})
if (!live) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve))
const url = live || 'http://127.0.0.1:' + local.address().port + '/'
const errors = []
const w = mobile ? 390 : 1536,
  h = mobile ? 844 : 960
const p = await browser.newPage({
  viewport: { width: w, height: h },
  isMobile: mobile,
  hasTouch: mobile,
  deviceScaleFactor: mobile ? 2 : 1,
  ...(mobile && !apple
    ? {
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      }
    : {}),
})
p.on('pageerror', (e) => {
  console.error(e.message)
  errors.push(e.message)
})
p.on('console', (e) => {
  if (e.type() === 'error') {
    console.log(e.text().slice(0, 400))
    errors.push(e.text())
  }
})
const read = () => p.evaluate(() => studio.stats)
const wait = async (f) => p.waitForFunction(f, null, { timeout: 30000 })
const point = ([x, y]) => [((x + 1) * w) / 2, ((1 - y) * h) / 2]
const press = (pos) => (mobile ? p.touchscreen.tap(...point(pos)) : p.mouse.click(...point(pos)))
const btn = (sel) => (mobile ? p.locator(sel).tap() : p.locator(sel).click())
const shot = async (name) => {
  if (!live)
    await p.screenshot({
      path: (process.argv.includes('save') ? 'shots/' : 'draft-') + 'final-' + name + '.png',
    })
}
try {
  await p.goto(url + '?review', { timeout: 45000 })
  await wait(() => window.studio?.stats.elapsed > 3.55)
  const s = await read()
  console.log('ready', s.calls, s.triangles, s.rain)
  const targets = [s.ticket.target, ...s.reading.targets, s.ui.sign, ...s.ui.trees]
  await shot(apple ? 'ios' : mobile ? 'android' : 'night')
  if (!mobile) {
    for (let i = 0; i < targets.length; i++) {
      await p.mouse.move(...point(targets[i]))
      await p.waitForTimeout(285)
      const r = await read()
      console.log(i, r.ui.hover, await p.locator('#tip').innerText())
      assert.equal(r.ui.hover, i + 1)
      if (i === 0 || i === 4) await shot('hover' + i)
    }
  }
  await press(targets[4])
  await p.waitForTimeout(560)
  let a = await read()
  assert.ok(a.rain.ages[0] < 2 && a.rain.ages[1] > 4 && a.rain.count > 540)
  if (!mobile) await p.mouse.move(10, 10)
  await press(targets[5])
  await press(targets[5])
  await p.waitForTimeout(740)
  a = await read()
  console.log('shaking', a.rain)
  assert.ok(a.rain.ages[1] < 2 && a.rain.count <= 1320)
  if (!mobile) {
    await p.mouse.move(10, 10)
    await shot('shaking')
  }
  await btn('#shower')
  const adjust = async (v) =>
    p.locator('#density').evaluate((el, val) => {
      el.value = val
      el.dispatchEvent(new Event('input'))
    }, v)
  await adjust(0)
  await wait(() => studio.stats.rain.count === 0)
  await adjust(100)
  await wait(() => studio.stats.rain.count === 830)
  if (!mobile) await shot('density')
  await btn('#pure')
  await p.waitForTimeout(800)
  assert.equal((await read()).ui.pure, true)
  assert.equal(await p.locator('main').evaluate((el) => getComputedStyle(el).opacity), '0')
  if (!mobile) {
    await shot('pure')
    if (process.argv.includes('fallback')) {
      const page = await p.screenshot({ type: 'jpeg', quality: 82 })
      writeFileSync('src/preview.jpg', page)
    }
  }
  await press([0, 0])
  await p.waitForTimeout(870)
  assert.equal((await read()).ui.pure, false)
  await press(targets[0])
  await wait(() => studio.stats.ticket.mode === 'ready')
  await btn('#ticket-close')
  await wait(() => studio.stats.ticket.mode === 'idle')
  await press(targets[1])
  await wait(() => studio.stats.reading.mode === 'read' || studio.stats.reading.mode === 'open')
  await btn('#next')
  await wait(() => studio.stats.reading.page === 1)
  await btn('#leave')
  await wait(() => studio.stats.reading.mode === 'idle')
  await btn('button[data-minute="540"]')
  await wait(() => studio.stats.time.minute === 540)
  if (mobile) {
    for (const [width, height] of [
      [320, 568],
      [844, 390],
      [360, 740],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(600)
      const ok = await p.evaluate(() => {
        const box = (x) => document.querySelector(x).getBoundingClientRect()
        return (
          box('header').right < box('#tools').left &&
          box('#clock').right <= innerWidth &&
          box('#clock').bottom <= innerHeight
        )
      })
      console.log(width, ok)
      assert.ok(ok)
      if (!apple) await shot('size' + width)
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS', url)
} finally {
  await browser.close()
  local.close()
}
