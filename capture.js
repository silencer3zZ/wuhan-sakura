import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'],
})
const small = process.argv.includes('draft')
const page = await browser.newPage({
  viewport: { width: small ? 1280 : 1920, height: small ? 800 : 1200 },
  deviceScaleFactor: 1,
})
page.on('console', (msg) => console.log(msg.text().slice(0, 900)))
page.on('pageerror', (e) => console.error(e))
try {
  await page.goto(pathToFileURL('index.html').href + '?review')
  await page.waitForFunction(() => window.studio?.stats.elapsed > 3.5, null, { timeout: 17000 })
  const shots = async (name) =>
    await page.screenshot({ path: (small ? 'draft-' : 'shots/') + name + '.png', timeout: 10000 })
  console.log(await page.evaluate(() => studio.stats))
  for (const [m, name] of [
    [1320, '07-night'],
    [540, '05-day'],
    [1080, '06-sunset'],
  ]) {
    await page.locator('[data-minute="' + m + '"]').click()
    await page.waitForFunction((m) => studio.stats.time.minute === m && !studio.stats.time.moving, m)
    console.log(await page.evaluate(() => studio.stats.time))
    await page.mouse.move(0, 0)
    await page.waitForTimeout(290)
    await shots(name)
  }
  if (process.argv.includes('details'))
    for (let [name, target, offset] of [
      ['02-bus', [2.396, 2.067, 1.254], [-9.128, 4.569, 12.747]],
      ['03-stop', [-5.463, 1.789, -1.468], [-1.21, 1.47, 8.241]],
      ['04-blossoms', [0.18, 7.48, 0.08], [-0.72, -0.573, 5.895]],
    ]) {
      await page.evaluate(([t, o]) => studio.view(t, o), [target, offset])
      await page.waitForTimeout(380)
      await shots(name)
    }
} finally {
  await browser.close()
}
