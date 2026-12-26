import { PI, TAU, texture, CONFIG } from './kit.js'
import { blossom } from './art.js'
import { ticketScene } from './prints.js'
const { width: W, height: H, seam: S } = CONFIG.ticket
const rose = '#a94e64',
  gold = '#bb8c52',
  ink = '#552f42',
  milk = '#fff7e9'
const song = '"STSong","Songti SC","SimSun",serif',
  roman = 'Georgia,"Times New Roman",serif'
let seed = 35569
const r = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
function label(c, str, x, y, size, col, font = song, space = 0) {
  c.save()
  c.fillStyle = col
  c.font = size + 'px ' + font
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const chars = Array.from(str),
    ws = chars.map((a) => c.measureText(a).width)
  x -= (ws.reduce((a, b) => a + b, 0) + space * (chars.length - 1)) * 0.5
  chars.forEach((a, i) => {
    if (size >= 18) {
      c.strokeStyle = col
      c.lineWidth = size >= 41 ? 0.83 : 0.58
      c.strokeText(a, x + ws[i] / 2, y)
    }
    c.fillText(a, x + ws[i] / 2, y)
    x += ws[i] + space
  })
  c.restore()
}
function arcText(c, s, radius, size, col, sw, down = false) {
  c.save()
  c.fillStyle = col
  c.font = 'bold ' + size + 'px ' + roman
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  Array.from(s).forEach((a, i) => {
    c.save()
    c.rotate((down ? -1 : 1) * sw * (i / (s.length - 1) - 0.5))
    c.fillText(a, 0, down ? radius : -radius)
    c.restore()
  })
  c.restore()
}
function rule(c, color, size, ...pts) {
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.lineWidth = size
  c.strokeStyle = color
  c.stroke()
}
function ring(c, radius, width, col) {
  c.beginPath()
  c.arc(0, 0, radius, 0, TAU)
  c.lineWidth = width
  c.strokeStyle = col
  c.stroke()
}
function fibers(c, w, h, n) {
  c.save()
  c.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < n; i++) {
    const x = r() * w,
      y = r() * h
    c.fillStyle = i % 2 ? '#824c3415' : '#ffffff43'
    c.fillRect(x, y, 0.6 + r() * 1.8, 0.3 + r() * 0.67)
    if (!(i % 36)) rule(c, '#713d2b0d', 0.43, [x, y], [x + r() * 6, y + r() * 2], [x + 9, y + 1])
  }
  c.restore()
}
function border(c, x, y, w, h, color) {
  c.strokeStyle = color
  c.lineWidth = 1.15
  c.beginPath()
  c.moveTo(x + 15, y)
  c.lineTo(x + w - 15, y)
  c.arc(x + w, y, 15, PI, PI / 2, true)
  c.lineTo(x + w, y + h - 15)
  c.arc(x + w, y + h, 15, -PI / 2, -PI, true)
  c.lineTo(x + 15, y + h)
  c.arc(x, y + h, 15, 0, -PI / 2, true)
  c.lineTo(x, y + 15)
  c.arc(x, y, 15, PI / 2, 0, true)
  c.stroke()
}
function postmark(c) {
  const col = '#af5364'
  c.save()
  c.translate(123, 301)
  c.rotate(0.19)
  ring(c, 86, 2.5, col)
  ring(c, 81, 1, col)
  ring(c, 58, 1.65, col)
  arcText(c, 'WUHAN CHERRY BLOSSOM', 69, 12.6, col, 3.73)
  arcText(c, '2026 · 03 · 25', 69, 12, col, 1.89, true)
  for (let sign of [-1, 1]) blossom(c, sign * 58, 37, 7, col)
  // Yellow Crane Tower, drawn as a five-storey seal.
  const level = (y, w) => {
    rule(
      c,
      col,
      2,
      [-w, y - 4],
      [-w * 0.7, y - 2],
      [0, y - 11],
      [w * 0.7, y - 2],
      [w, y - 4],
      [w * 0.8, y + 1],
      [-w * 0.8, y + 1],
      [-w, y - 4],
    )
    for (let k of [-0.56, -0.22, 0.22, 0.56]) rule(c, col, 1.5, [k * w, y + 1], [k * w, y + 9])
  }
  rule(c, col, 1.6, [0, -47], [0, -24])
  for (let j = 0; j < 5; j++) level(-26 + j * 13, 17 + j * 4.1)
  rule(c, col, 2, [-32, 36], [32, 36])
  blossom(c, -29, -19, 17, col, 0.37)
  for (let k of [1, 2, 3]) rule(c, col, 1.4, [20, -18 - k * 4], [24, -20 - k * 4], [28, -18 - k * 4])
  c.restore()
}
let art
function picture() {
  if (!art) {
    art = document.createElement('canvas')
    art.width = 1024
    art.height = 900
    ticketScene(art)
    const c = art.getContext('2d')
    c.globalCompositeOperation = 'destination-in'
    const grad = c.createLinearGradient(720, 0, 1024, 0)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(1, '#fff0')
    c.fillStyle = grad
    c.fillRect(0, 0, 1024, 900)
  }
  return art
}
function perforate(c, x) {
  c.save()
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  for (const y of [0, H]) {
    c.beginPath()
    c.arc(x, y, 16, 0, TAU)
    c.fill()
  }
  for (let i = 0; i < 28; i++) {
    const y = 25 + (i * (H - 50)) / 27
    c.beginPath()
    c.roundRect(x - 2.28, y - 5.3, 4.56, 10.6, 2.24)
    c.fill()
  }
  c.restore()
}
function paper(w, h, draw, scale = 2) {
  return texture(w * scale, h * scale, (c) => {
    c.scale(scale, scale)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    draw(c, w, h)
  })
}
export function ticketFace(time, period) {
  return paper(S, H, (c) => {
    seed = 52025
    const base = c.createLinearGradient(0, 0, S, H)
    base.addColorStop(0, '#f6e5cf')
    base.addColorStop(0.52, '#fff9ec')
    base.addColorStop(1, '#fff0df')
    c.fillStyle = base
    c.beginPath()
    c.roundRect(0, 0, S, H, [15, 0, 0, 15])
    c.fill()
    c.save()
    c.globalAlpha = 0.093
    for (let [x, y, s] of [
      [865, 382, 89],
      [896, 60, 50],
      [401, 208, 74],
      [523, 35, 34],
      [686, 273, 22],
      [570, 350, 28],
    ])
      blossom(c, x, y, s, rose, 0.28)
    c.restore()
    c.save()
    c.beginPath()
    c.roundRect(20, 20, 473, 354, 7)
    c.clip()
    c.drawImage(picture(), 20, 20, 458, 363)
    c.restore()
    border(c, 14, 14, S - 28, H - 28, '#be905b')
    border(c, 18, 18, S - 36, H - 36, '#d9ab92')
    const X = 674
    label(c, '武汉 · 樱花季', X, 76, 26, rose, song, 4)
    for (let d of [-1, 1]) {
      rule(c, gold, 1, [X + d * 141, 76], [X + d * 195, 76])
      blossom(c, X + d * 130, 76, 8, rose, 0.1)
    }
    label(c, '花开的这一站', X, 161, 72, ink, song, 5)
    label(c, 'A STOP UNDER THE BLOSSOMS', X, 227, 18, rose, roman, 3.13)
    rule(c, '#bc8b6677', 1, [459, 264], [890, 264])
    label(c, '出发站', 528, 298, 22, rose, song, 6)
    label(c, '目的站', 817, 298, 22, rose, song, 6)
    label(c, '江城春日', 528, 340, 31, ink, song, 3)
    label(c, '东湖樱园', 817, 340, 31, ink, song, 3)
    rule(c, gold, 1.6, [613, 327], [658, 327])
    rule(c, gold, 1.6, [690, 327], [735, 327], [725, 319])
    blossom(c, X, 327, 12, '#bd6577')
    rule(c, '#ca906c', 1, [29, 382], [S - 29, 382])
    label(c, '2026.03.25', 145, 422, 32, ink, roman, 1.7)
    rule(c, gold, 1, [255, 405], [255, 438])
    label(c, time, 326, 422, 32, ink, roman, 1.7)
    c.fillStyle = rose
    c.beginPath()
    c.roundRect(394, 403, 89, 38, 6)
    c.fill()
    label(c, period, 439, 422, 24, milk, song, 3)
    label(c, 'WUHAN SPRING SPECIAL', 724, 423, 19, '#895247', roman, 3.1)
    fibers(c, S, H, 88000)
    perforate(c, S)
  })
}
export function ticketStub() {
  return paper(W - S, H, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#f4bcc2')
    g.addColorStop(0.51, '#ffe0db')
    g.addColorStop(1, '#f2bac4')
    c.fillStyle = g
    c.beginPath()
    c.roundRect(0, 0, w, h, [0, 15, 15, 0])
    c.fill()
    c.save()
    c.globalAlpha = 0.1
    for (let [x, y, s] of [
      [184, 72, 49],
      [27, 170, 61],
      [186, 394, 42],
    ])
      blossom(c, x, y, s, rose, 0.28)
    c.restore()
    border(c, 14, 14, w - 28, h - 28, '#b67462')
    border(c, 18, 18, w - 36, h - 36, '#cf9884')
    for (let i = 0; i < 4; i++) label(c, '樱花车票'[i], w / 2, 58 + i * 41, 35, '#803747')
    for (let x of [72, w - 72]) {
      rule(c, '#ae6a59', 1, [x, 61], [x, 176])
      blossom(c, x, 49, 7, '#b36464')
    }
    postmark(c)
    label(c, 'No. 000325', 115, 421, 23, '#86394c', roman, 1.23)
    rule(c, rose, 1.8, [197, 414], [209, 426], [209, 416])
    rule(c, rose, 1.8, [209, 426], [199, 426])
    fibers(c, w, h, 27600)
    perforate(c, 0)
  })
}
export function checked() {
  return paper(256, 256, (c) => {
    c.translate(128, 128)
    c.fillStyle = '#fff2dc44'
    c.beginPath()
    c.arc(0, 0, 117, 0, TAU)
    c.fill()
    const red = '#ad1539'
    ring(c, 118, 5, red)
    ring(c, 110, 1.8, red)
    arcText(c, 'WUHAN · SAKURA', 91, 16, red, 2.52)
    arcText(c, '2026.03.25', 91, 17, red, 1.92, true)
    blossom(c, 0, -54, 21, red)
    for (let d of [-1, 1]) blossom(c, d * 88, 44, 9, red)
    rule(c, red, 2.8, [-98, -30], [98, -30])
    rule(c, red, 2.8, [-98, 33], [98, 33])
    label(c, '已检票', 0, 3, 51, red, '"STKaiti",KaiTi,SimSun,serif', 6)
    label(c, '东湖樱园', 0, 56, 20, red, song, 5)
    c.globalCompositeOperation = 'destination-out'
    for (let j = 0; j < 10843; j++) {
      c.fillStyle = r() < 0.7 ? '#0005' : '#000c'
      c.fillRect(r() * 256 - 128, r() * 256 - 128, r() * 2.2, r() * 1.5)
    }
  })
}

export function envelope(kind) {
  const flap = kind === 'flap',
    front = kind === 'front'
  return paper(
    1300,
    flap ? 390 : 610,
    (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, flap ? '#ffe7e5' : '#d790a3')
      g.addColorStop(0.55, flap ? '#f5cdd4' : '#e4aabd')
      g.addColorStop(1, flap ? '#ecadc0' : '#ecb0ba')
      c.fillStyle = g
      if (flap) {
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(1300, 0)
        c.lineTo(698, 353)
        c.quadraticCurveTo(650, 389, 602, 353)
        c.closePath()
        c.fill()
        rule(c, '#ac666e', 1, [0, 0], [607, 354], [649, 369], [693, 354], [1300, 0])
        rule(c, '#bf8e63', 2, [36, 3], [618, 342], [650, 354], [682, 342], [1264, 3])
        rule(c, '#fff8ed', 2, [48, 1], [621, 336], [650, 347], [679, 336], [1252, 1])
        c.save()
        c.globalAlpha = 0.32
        for (let j = 0; j < 5; j++) {
          c.save()
          c.translate(650, 161)
          c.rotate((j * TAU) / 5)
          c.beginPath()
          c.moveTo(0, -12)
          c.bezierCurveTo(-71, -54, -49, -116, -11, -114)
          c.lineTo(0, -96)
          c.lineTo(11, -114)
          c.bezierCurveTo(49, -116, 71, -54, 0, -12)
          c.lineWidth = 3
          c.strokeStyle = '#ab5864'
          c.stroke()
          c.translate(0, 3)
          c.strokeStyle = '#fff'
          c.stroke()
          c.restore()
        }
        blossom(c, 650, 163, 84, '#fff6eb')
        c.restore()
      } else if (front) {
        const side = c.createLinearGradient(0, 0, w, 0)
        side.addColorStop(0, '#ffd8db')
        side.addColorStop(0.45, '#d495a3')
        side.addColorStop(1, '#ffd8db')
        c.fillStyle = side
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(650, 353)
        c.lineTo(w, 0)
        c.lineTo(w, h)
        c.lineTo(0, h)
        c.closePath()
        c.fill()
        const frontGrad = c.createLinearGradient(0, 241, 0, h)
        frontGrad.addColorStop(0, '#ffe2df')
        frontGrad.addColorStop(1, '#e9aebc')
        c.fillStyle = frontGrad
        c.beginPath()
        c.moveTo(0, h)
        c.lineTo(608, 281)
        c.quadraticCurveTo(650, 261, 692, 281)
        c.lineTo(w, h)
        c.fill()
        rule(c, '#ffebdc', 3, [5, h - 4], [608, 281], [650, 272], [692, 281], [1295, h - 4])
        rule(c, '#b78361', 1.5, [32, h - 16], [1268, h - 16])
        label(c, 'W U H A N   ·   C H E R R Y   B L O S S O M', 650, 510, 18, '#925660', roman, 2)
        for (let d of [-1, 1]) blossom(c, 650 + d * 278, 510, 13, '#af6571')
      } else {
        c.beginPath()
        c.roundRect(0, 0, w, h, 9)
        c.fill()
      }
      fibers(c, w, h, 65000)
    },
    1,
  )
}
export function seal() {
  return paper(200, 200, (c) => {
    c.translate(100, 100)
    c.shadowColor = '#86304d93'
    c.shadowBlur = 14
    c.shadowOffsetY = 11
    const g = c.createLinearGradient(0, -79, 0, 79)
    g.addColorStop(0, '#ffddde')
    g.addColorStop(0.47, '#eb91a9')
    g.addColorStop(1, '#b64f6d')
    blossom(c, 0, 0, 81, g)
    c.shadowColor = 'transparent'
    blossom(c, 0, -3, 74, '#ffced2')
    blossom(c, 0, 0, 69, '#d36a85')
    blossom(c, 0, -2, 65, '#f8a7b5')
    ring(c, 35, 2, '#bc506b')
    ring(c, 33, 2, '#ffe1cc')
    blossom(c, 0, 0, 28, '#ae4462')
    blossom(c, 0, -1.8, 26, '#ffe1c8')
  })
}
export function shadow(w, h) {
  return paper(
    w + 180,
    h + 180,
    (c) => {
      c.shadowColor = '#150819be'
      c.shadowBlur = 34
      c.shadowOffsetY = 15
      c.fillStyle = '#210f23'
      c.beginPath()
      c.roundRect(98, 96, w - 16, h - 12, 16)
      c.fill()
      c.shadowColor = 'transparent'
      c.globalCompositeOperation = 'destination-out'
      c.fillRect(96, 94, w - 12, h - 8)
    },
    1,
  )
}
