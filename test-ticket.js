import { chromium, webkit } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import http from 'node:http'
const local = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(fs.readFileSync('index.html'))
})
import assert from 'node:assert/strict'
const draft = process.argv.includes('draft'),
  apple = process.argv.includes('webkit')
const browser = apple
  ? await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE })
  : await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist'] })
const errors = []
const p = await browser.newPage({
  viewport: apple
    ? { width: 390, height: 844 }
    : draft
      ? { width: 1280, height: 800 }
      : { width: 1920, height: 1200 },
  hasTouch: true,
  isMobile: apple,
})
p.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
p.on('console', (e) => {
  if (e.type() === 'error') {
    console.log(e.text().slice(0, 350))
    errors.push(e.text())
  }
})
const state = () => p.evaluate(() => studio.stats.ticket)
const until = (mode) => p.waitForFunction((m) => studio.stats.ticket.mode === m, mode, { timeout: 9900 })
async function hit() {
  const s = await state(),
    { width: w, height: h } = p.viewportSize()
  const coords = [((1 + s.target[0]) * w) / 2, ((1 - s.target[1]) * h) / 2]
  if (w < 500) await p.touchscreen.tap(...coords)
  else await p.mouse.click(...coords)
}
async function shot(n) {
  const name = (draft || apple ? 'draft-' : 'shots/') + 'ticket-' + n + '.png'
  await p.screenshot({ path: name })
  console.log(name, (await state()).mode)
}
try {
  if (apple) await new Promise((done) => local.listen(0, '127.0.0.1', done))
  else await p.context().setOffline(true)
  await p.goto(
    apple
      ? 'http://127.0.0.1:' + local.address().port + '/?review'
      : pathToFileURL('index.html').href + '?review',
  )
  await p.waitForFunction(() => window.studio?.stats.elapsed > 3.53, null, { timeout: 25000 })
  if (!apple) {
    await hit()
    await p.waitForFunction(() => studio.stats.ticket.age > 0.76)
    await shot('01-letter')
    await p.waitForFunction(() => studio.stats.ticket.age > 1.95)
    await shot('02-open')
    await until('ready')
    await p.waitForTimeout(350)
    assert.equal((await state()).period, '夜樱')
    assert.equal((await state()).time, '22:00')
    await shot('03-pass')
    let { x, y, width: w, height: h } = await p.locator('#tear').boundingBox()
    const d = (await state()).amount
    x += w * 0.42
    y += h * 0.39
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + d * 0.6 * 0.6, y + d * 0.8 * 0.6, { steps: 12 })
    const mid = await state()
    console.log(mid)
    assert.ok(mid.p > 0.54 && mid.p < 0.68)
    await shot('04-tear')
    await p.mouse.move(x + d * 0.16, y + d * 0.22, { steps: 5 })
    assert.ok(Math.abs((await state()).p - 0.27) < 0.02)
    await p.mouse.move(x + d * 0.414, y + d * 0.552, { steps: 7 })
    assert.ok(Math.abs((await state()).p - 0.69) < 0.009)
    assert.equal((await state()).detached, false)
    await p.mouse.up()
    await until('ready')
    assert.equal((await state()).p, 0)
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + d * 0.46, y + d * 0.63, { steps: 16 })
    await p.mouse.up()
    await until('checked')
    await p.waitForTimeout(950)
    assert.equal(await p.locator('#ticket-hint span').textContent(), '春天已抵达，欢迎来到武汉。')
    await shot('05-stamped')
    await p.waitForTimeout(1550)
    await shot('06-finish')
    await p.locator('#ticket-close').click()
    await until('idle')
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForTimeout(420)
  }
  await p.locator('#minutes').evaluate((el) => {
    el.value = 1103
    el.dispatchEvent(new Event('input'))
  })
  await hit()
  await until('ready')
  assert.equal((await state()).time, '18:23')
  assert.equal((await state()).period, '暮樱')
  assert.equal((await state()).detached, false)
  await shot(apple ? 'webkit' : '07-phone')
  if (!apple) {
    const b = await p.locator('#tear').boundingBox()
    const cdp = await p.context().newCDPSession(p)
    const finger = (type, t) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [{ x: b.x + 0.39 * b.width + 30 * t, y: b.y + 0.36 * b.height + 66 * t }],
      })
    await finger('touchStart', 0)
    await finger('touchMove', 0.57)
    await finger('touchEnd')
    await until('ready')
    await finger('touchStart', 0)
    for (let t = 1; t <= 10; t++) await finger('touchMove', t / 10)
    await finger('touchEnd')
    await until('checked')
    await p.waitForTimeout(1390)
    await shot('08-phone-checked')
    await p.locator('#ticket-close').tap()
    await until('idle')
  } else {
    await p.locator('#tear').focus()
    await p.keyboard.press('Enter')
    await until('checked')
    await p.waitForTimeout(1170)
    await shot('webkit-done')
    await p.keyboard.press('Escape')
    await until('idle')
  }
  await hit()
  await until('enter')
  await p.keyboard.press('Escape')
  await until('idle')
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  local.close()
  await browser.close()
}
