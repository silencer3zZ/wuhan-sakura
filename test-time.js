import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist'] })
const failures = []
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true })
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text())
  })
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('blob:null/')) failures.push(r.url())
  })
  // The procedural poster worker is an in-memory Blob inside the standalone file.
  await page.context().setOffline(true)
  await page.goto(pathToFileURL('index.html').href + '?review')
  await page.waitForFunction(() => window.studio?.stats.elapsed > 3.45)
  const read = () => page.evaluate(() => studio.stats.time)
  const preset = (m) => page.locator('[data-minute="' + m + '"]').click()
  const ready = (m) =>
    page.waitForFunction((m) => !studio.stats.time.moving && studio.stats.time.minute === m, m)
  const initial = await read()
  assert.equal(initial.minute, 1320)
  assert.equal(initial.paint, 'a95573')
  await preset(540)
  await page.waitForTimeout(260)
  let mid = await read()
  assert.ok(mid.moving && mid.minute < 1320 && mid.minute > 540)
  await ready(540)
  const day = await read()
  assert.equal(day.paint, 'f5b8cb')
  await preset(1080)
  await ready(1080)
  const dusk = await read()
  assert.equal(dusk.paint, 'e99aa9')
  for (let i = 0; i < 3; i++) assert.ok(day.levels[i] < dusk.levels[i] && dusk.levels[i] < initial.levels[i])
  await preset(1320)
  await ready(1320)
  assert.deepEqual(await read(), initial)
  const drag = page.locator('#minutes')
  const box = await drag.boundingBox()
  const location = (f) => box.x + 10 + f * (box.width - 20)
  const y = box.y + box.height / 2
  await page.mouse.move(location(1), y)
  await page.mouse.down()
  const values = []
  for (let i = 9; i >= 0; i--) {
    await page.mouse.move(location(i / 10), y, { steps: 2 })
    const cur = await read()
    assert.ok(Math.abs(cur.minute - (540 + i * 78)) < 5)
    values.push(cur)
  }
  await page.mouse.up()
  assert.ok(new Set(values.map((v) => v.paint)).size >= 9)
  console.log(
    'Mouse drag samples',
    values.map((v) => v.minute),
  )
  await drag.press('Home')
  await drag.press('ArrowRight')
  assert.equal(await page.locator('#clock output').textContent(), '09:01')
  await drag.press('End')
  assert.equal(await page.locator('#clock output').textContent(), '22:00')
  await preset(540)
  await page.waitForTimeout(220)
  await preset(1080)
  await page.waitForTimeout(130)
  await page.mouse.click(location(0.5), y)
  assert.ok(Math.abs((await read()).minute - 930) < 5 && !(await read()).moving)
  for (let n of [1136, 1170, 1200]) {
    await drag.evaluate((el, m) => {
      el.value = m
      el.dispatchEvent(new Event('input'))
    }, n)
    await page.waitForTimeout(260)
    await page.screenshot({ path: 'draft-time-' + n + '.png' })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('[data-minute="1320"]').tap()
  await ready(1320)
  const cdp = await page.context().newCDPSession(page)
  const b = await drag.boundingBox()
  const touch = (type, f) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: b.x + 10 + f * (b.width - 20), y: b.y + b.height / 2 }],
    })
  await touch('touchStart', 1)
  for (let i = 9; i >= 3; i--) await touch('touchMove', i / 10)
  await touch('touchEnd')
  await page.waitForTimeout(200)
  const touchResult = await read()
  console.log('Touch', touchResult.minute)
  assert.ok(Math.abs(touchResult.minute - 774) < 6)
  await page.screenshot({ path: 'draft-touch.png' })
  assert.deepEqual(failures, [])
  console.log('Transition, mouse, keyboard, touch, offline checks passed')
} finally {
  await browser.close()
}
