import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('blob:null/')) errors.push(r.url())
  })
  // The procedural poster worker is an in-memory Blob inside the standalone file.
  await page.context().setOffline(true)
  await page.goto(pathToFileURL('index.html').href + '?review')
  const get = () => page.evaluate(() => studio.stats)
  const start = await get()
  await page.waitForFunction(() => studio.stats.elapsed > 3.5)
  const end = await get()
  assert.ok(start.radius > end.radius)
  console.log('Intro', start.radius, end)
  console.log(
    'FPS',
    await page.evaluate(async () => {
      const frames = []
      for (let i = 0; i <= 120; i++) frames.push(await new Promise(requestAnimationFrame))
      return 120000 / (frames.at(-1) - frames[0])
    }),
  )
  await page.mouse.move(1360, 470)
  await page.mouse.down()
  await page.mouse.move(1120, 511, { steps: 16 })
  await page.mouse.up()
  const rotate = await get()
  assert.ok(Math.abs(rotate.azimuth - end.azimuth) > 0.2)
  await page.mouse.wheel(0, -386)
  await page.waitForTimeout(500)
  const zoom = await get()
  assert.ok(zoom.radius < rotate.radius)
  console.log('rotate', rotate.azimuth, 'zoom', zoom.radius)
  await page.mouse.wheel(0, -70000)
  await page.waitForTimeout(320)
  assert.ok((await get()).radius >= end.distance * 0.34 - 0.01)
  await page.mouse.wheel(0, 70000)
  await page.waitForTimeout(320)
  assert.ok((await get()).radius <= end.distance * 1.65 + 0.01)
  for (let [width, height] of [
    [1366, 768],
    [390, 844],
    [810, 1080],
    [360, 690],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(515)
    await page.screenshot({ path: 'draft-' + width + '.png' })
    const passes = await page.evaluate(() =>
      ['section', 'footer', 'header', 'p'].every((s) => {
        const r = document.querySelector(s).getBoundingClientRect()
        return r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1
      }),
    )
    console.log(width, 'text fit', passes)
  }
  console.log('errors', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
