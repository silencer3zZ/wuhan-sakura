import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist'] })
const draft = process.argv.includes('draft'),
  errors = []
const p = await browser.newPage({
  viewport: draft ? { width: 1280, height: 800 } : { width: 1920, height: 1200 },
  hasTouch: true,
})
p.on('pageerror', (e) => {
  console.error(e.message)
  errors.push(e.message)
})
p.on('console', (e) => {
  if (e.type() === 'error') {
    console.log(e.text().slice(0, 1000))
    errors.push(e.text())
  }
})
p.on('request', (r) => {
  if (r.url().startsWith('http')) errors.push(r.url())
})
const state = () => p.evaluate(() => studio.stats.reading)
const wait = async (mode, i) =>
  p.waitForFunction(
    ([mode, i]) => {
      const s = studio.stats.reading
      return s.mode === mode && s.page === i && s.flip === null
    },
    [mode, i],
    { timeout: 13000 },
  )
async function coords(id) {
  const [x, y] = (await state()).targets[id],
    { width, height } = p.viewportSize()
  return [((1 + x) * width) / 2, ((1 - y) * height) / 2]
}
async function click(id) {
  const a = await coords(id)
  await p.mouse.click(...a)
}
const shot = (name) => p.screenshot({ path: name + '.png', timeout: 10000 })
try {
  await p.goto(pathToFileURL('index.html').href + '?review')
  await p.waitForFunction(() => window.studio?.stats.elapsed > 3.5, null, { timeout: 18000 })
  const home = await state()
  console.log(home)
  await click(0)
  await p.waitForTimeout(900)
  console.log('Flight', await state())
  await wait('open', 0)
  for (const [i, name] of ['east-lake', 'luojia', 'bridge', 'night'].entries()) {
    if (i) {
      await p.locator('#next').click()
      if (i === 1) {
        await p.waitForFunction(() => studio.stats.reading.flip > 0.32)
        await shot('draft-curl')
        await p.waitForFunction(() => studio.stats.reading.flip > 0.58)
        await shot('draft-curl2')
      }
      await wait('open', i)
    }
    await p.mouse.move(1, 1)
    await p.waitForTimeout(220)
    assert.equal((await p.locator('#count').textContent()).trim(), i + 1 + ' / 4')
    const base = '0' + (i + 1) + '-' + name
    const png=await shot((draft ? 'draft-' : 'shots/read-') + base)
    const spread=await p.evaluate(async data=>{
      const img=new Image()
      img.src='data:image/png;base64,'+data
      await img.decode()
      const ctx=new OffscreenCanvas(64,64).getContext('2d')
      ctx.drawImage(img,img.width*.392,img.height*.18,img.width*.216,img.height*.5,0,0,64,64)
      const values=ctx.getImageData(0,0,64,64).data.filter((_,i)=>i%4===1)
      return Math.max(...values)-Math.min(...values)
    },png.toString('base64'))
    assert.ok(spread>74,'Poster missing from screenshot '+base)
    console.log(base, await p.locator('#verse').textContent())
    if (!draft) {
      fs.mkdirSync('posters', { recursive: true })
      const data = await p.evaluate((i) => studio.poster(i), i)
      fs.writeFileSync('posters/' + base + '.png', Buffer.from(data.split(',')[1], 'base64'))
    }
  }
  assert.ok(await p.locator('#next').isDisabled())
  await p.locator('#previous').click()
  await wait('open', 2)
  await p.locator('#leave').click()
  await wait('idle', 2)
  const back = await state()
  console.log('Return', back.position)
  home.position.forEach((v, i) => assert.ok(Math.abs(v - back.position[i]) < 0.00001))
  await p.mouse.move(740, 341)
  await p.mouse.wheel(0, -303)
  await p.waitForTimeout(330)
  await p.mouse.down()
  await p.mouse.move(695, 350, { steps: 6 })
  await p.mouse.up()
  await p.waitForTimeout(840)
  await p.locator('#minutes').evaluate((el) => {
    el.value = 983
    el.dispatchEvent(new Event('input'))
  })
  const rotated = await state()
  await click(1)
  await wait('open', 2)
  await p.keyboard.press('ArrowLeft')
  await wait('open', 1)
  await p.keyboard.press('Escape')
  await wait('idle', 1)
  const restored = await state()
  console.log('Rotated', rotated.position, restored.position)
  rotated.position.forEach((v, i) => assert.ok(Math.abs(v - restored.position[i]) < 0.002))
  assert.equal(await p.evaluate(() => studio.stats.time.minute), 983)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(450)
  await p.touchscreen.tap(...(await coords(1)))
  await wait('open', 1)
  await shot('draft-reader-mobile')
  const cdp = await p.context().newCDPSession(p)
  const finger = (type, x) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 350 }] })
  await finger('touchStart', 330)
  await finger('touchMove', 150)
  await finger('touchEnd')
  await wait('open', 2)
  await p.locator('#previous').tap()
  await wait('open', 1)
  await p.locator('#next').tap()
  await wait('open', 2)
  await p.locator('#leave').tap()
  await wait('idle', 2)
  assert.deepEqual(errors, [])
  console.log('Passed desktop + touch reader')
} finally {
  await browser.close()
}
