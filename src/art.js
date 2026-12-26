import { C, TAU, random as R, pick, texture, print } from './kit.js'
export function blossom(c, x, y, r, color = C.soft, a = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  for (let i = 0; i < 5; i++) {
    c.rotate(TAU / 5)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-0.36, -0.18, -0.57, -0.88, -0.115, -1)
    c.lineTo(0, -0.85)
    c.lineTo(0.115, -1)
    c.bezierCurveTo(0.57, -0.88, 0.36, -0.18, 0, 0)
    c.fillStyle = color
    c.fill()
  }
  c.fillStyle = '#ffe095'
  for (let i = 0; i < 10; i++) {
    c.rotate(TAU / 10)
    c.fillRect(-0.012, 0, 0.024, 0.27)
    c.beginPath()
    c.arc(0, 0.27, 0.044, 0, TAU)
    c.fill()
  }
  c.restore()
}
function branch(c, x, y, len, angle, tier, palette) {
  let tx = x + Math.cos(angle) * len,
    ty = y + Math.sin(angle) * len
  c.strokeStyle = tier > 2 ? '#734a4b' : '#986557'
  c.lineWidth = tier * tier * 0.66
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo((tx + x) * 0.5, (ty + y) * 0.5 + len * 0.13, tx, ty)
  c.stroke()
  if (tier > 1)
    for (let sign of [-1, 1])
      branch(c, tx, ty, len * R(0.61, 0.84), angle + sign * R(0.2, 0.76), tier - 1, palette)
  if (tier < 4)
    for (let i = 0; i < 18; i++) {
      c.globalAlpha = R(0.35, 0.93)
      blossom(c, tx + R(-57, 57), ty + R(-40, 40), R(5, 23), pick(palette), R(0, 5))
      c.globalAlpha = 1
    }
}
export function poster() {
  return texture(768, 1200, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h)
    ;['#a9d6e0', '#fff9e9', '#ffedda', '#8bb9c2', '#fff8ed'].forEach((s, i) =>
      grad.addColorStop([0, 0.33, 0.49, 0.5, 0.92][i], s),
    )
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#bfd4d5', '#a1c1c2', '#84aaad', '#648e91'][j]
      c.beginPath()
      c.moveTo(0, 600)
      for (let x = 0; x <= w; x += 5) c.lineTo(x, 477 + 26 * j + 31 * Math.sin(x / 117 + j) + R(-9, 10))
      c.lineTo(w, 600)
      c.fill()
    }
    for (let i = 0; i < 730; i++) {
      c.fillStyle = pick(['#fff6e989', '#578f9938', '#fffdf889'])
      c.fillRect(R(0, w), R(600, 1110), R(6, 88), R(1, 5))
    }
    c.fillStyle = '#476069'
    c.fillRect(532, 291, 4, 279)
    for (let j = 0; j < 5; j++) {
      let y = 346 + j * 46,
        s = 45 + j * 8
      c.fillStyle = '#5f7173'
      c.fillRect(534 - s * 0.54, y, s * 1.08, 50)
      c.fillStyle = '#475964'
      c.beginPath()
      c.moveTo(534 - s, y)
      c.quadraticCurveTo(534, y + 12, 534 + s, y)
      c.lineTo(534, y - 29)
      c.fill()
      for (let a = -2; a <= 2; a++) {
        c.fillStyle = '#f5dcbc'
        c.fillRect(531 + a * 9, y + 10, 5, 12)
      }
      c.fillStyle = '#53737a40'
      c.fillRect(534 - s, 607 + (4 - j) * 32, 2 * s, 10)
    }
    branch(c, -20, 315, 245, -0.51, 5, [C.snow, C.pale, C.soft, C.bud])
    branch(c, -53, 695, 133, -0.91, 4, [C.snow, C.soft, '#f4a4b8'])
    for (let i = 0; i < 135; i++) blossom(c, R(0, w), R(300, 1030), R(2, 9), pick([C.pale, C.soft, C.snow]))
    c.strokeStyle = '#fff7ee'
    c.lineWidth = 17
    c.strokeRect(12, 12, w - 24, h - 24)
    print(c, '东 湖 · 樱 落 湖 畔', 384, 950, 53, '#674650')
    print(c, 'Sakura', 384, 1059, 110, '#b0697d', '"Monotype Corsiva","Segoe Script",cursive')
    for (let i = 0; i < 54000; i++) {
      c.fillStyle = pick(['#fff3', '#68453910'])
      c.fillRect(R(0, w), R(0, h), 2, 2)
    }
  })
}
export function vines() {
  return texture(2048, 254, (c, w, h) => {
    for (let k = 0; k < 2; k++) {
      c.save()
      if (k) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      for (let i = 0; i < 14; i++) {
        let x = R(0, 377),
          y = R(10, 200)
        c.lineWidth = R(2, 6)
        c.strokeStyle = '#fff3e5'
        c.beginPath()
        c.moveTo(x - 210, 262)
        c.quadraticCurveTo(x - 50, y + 4, x + 85, y)
        c.stroke()
        for (let a = 0; a < 4; a++)
          blossom(c, x + R(-78, 91), y + R(-40, 40), R(9, 36), pick([C.pale, C.cream, C.soft]), R(0, 4))
      }
      c.restore()
    }
  })
}
export function skyline() {
  return texture(1200, 300, (c, w, h) => {
    c.fillStyle = c.strokeStyle = '#edc484'
    c.lineWidth = 5
    for (let i = 0; i < 7; i++) {
      let x = 50 + i * 155
      c.fillRect(x, 192, 18, 100)
      c.fillRect(x - 14, 185, 48, 12)
      for (let j = 0; j < 6; j++) {
        c.beginPath()
        c.moveTo(x + j * 26, 179)
        c.lineTo(x + 13 + j * 26, 127)
        c.lineTo(x + 26 + j * 26, 179)
        c.stroke()
      }
    }
    c.fillRect(0, 179, w, 8)
    c.fillRect(0, 124, w, 5)
  })
}
