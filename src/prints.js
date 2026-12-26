// All marks are drawn in a 1024 by 1600 print coordinate system.
// The printmaker has its own random stream so a page turn cannot move the trees.
export const issues = [
  ['东湖', '樱落湖畔', '东湖的风很轻，', '刚好吹落一场樱花。', 'EAST LAKE'],
  ['珞珈', '樱花大道', '珞珈山下，', '春天有了粉白色的名字。', 'LUOJIA HILL'],
  ['江城', '春风过桥', '长江载着春风而来，', '江城便开满了花。', 'YANGTZE RIVER'],
  ['夜樱', '花开如雪', '夜色落在枝头，', '樱花替星星亮了一晚。', 'NIGHT BLOSSOMS'],
]
const W = 1024,
  H = 1600,
  PI = Math.PI,
  TAU = 2 * PI
const sakura = ['#fff8f3', '#fff2eb', '#ffdadc', '#ffb8c6', '#ee8da3', '#f7abbc', '#ffedf2']
const nightFlowers = ['#fff7e6', '#ffb89b', '#f99ea4', '#db819d', '#a07196', '#f59db0', '#ffc4b4']
let c, seed
const rnd = (a = 0, b = 1) =>
  a + (b - a) * ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
const pick = (a) => a[Math.floor(rnd(0, a.length))]
function rect(x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function oval(x, y, w, h, color, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, angle, 0, TAU)
  c.fillStyle = color
  c.fill()
}
function path(points, col, size = 0, fill = false) {
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  if (size) {
    c.lineWidth = size
    c.strokeStyle = col
    c.stroke()
  }
  if (!size || fill) {
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
}
function fade(y, to, colors) {
  const grad = c.createLinearGradient(0, y, 0, to)
  colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v))
  return grad
}
function halo(x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  rect(x - r, y - r, r * 2, r * 2, g)
}
function wash(x, y, w, h, color, alpha = 0.12, rough = 0.18) {
  const saved = c.globalAlpha
  c.globalAlpha *= alpha
  for (let i = 0; i < 4; i++) {
    const p = []
    for (let k = 0; k < 36; k++) {
      let a = (TAU * k) / 36,
        f = rnd(1 - rough, 1 + rough)
      p.push([x + Math.sin(a) * w * f, y + Math.cos(a) * h * f])
    }
    path(p, color)
  }
  c.globalAlpha = saved
}
function brush(x, y, u, v, w, col) {
  let len = Math.hypot(u - x, v - y)
  let dx = (((v - y) / len) * w) / 2,
    dy = (((x - u) / len) * w) / 2
  const mark = [
    [x + dx, y + dy],
    [u + dx * 0.55, v + dy * 0.55],
    [u - dx * 0.79, v - dy * 0.79],
    [x - dx, y - dy],
  ]
  path(mark, col)
}
function clouds(n, y1, y2, color) {
  for (let i = 0; i < n; i++) {
    const x = rnd(-50, 1070),
      y = rnd(y1, y2)
    wash(x, y, rnd(58, 242), rnd(7, 46), color, 0.038, 0.38)
  }
}
function ridge(y, amp, col, rough = 7) {
  const a = rnd(0, 5),
    pts = [[-10, y + amp + 10]]
  for (let x = -10; x <= 1040; x += 4) {
    const h =
      amp * (0.52 * Math.sin(x * 0.009 + a) + 0.27 * Math.cos(x * 0.019 + a) + 0.21 * Math.sin(x * 0.036 + a))
    pts.push([x, y + h + rnd(-rough, rough)])
  }
  pts.push([1040, y + amp + 12])
  path(pts, col)
}
function birds(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    c.save()
    c.translate(x + rnd(-102, 104), y + rnd(-48, 51))
    c.rotate(rnd(-0.6, 0.53))
    let s = rnd(0.28, 0.96)
    c.scale(s, s)
    c.beginPath()
    c.moveTo(-18, -7)
    c.quadraticCurveTo(-3, -5, 0, 2)
    c.quadraticCurveTo(6, -7, 19, -5)
    c.quadraticCurveTo(6, -4, 0, 6)
    c.closePath()
    c.fillStyle = color
    c.fill()
    c.restore()
  }
}
function petal(x, y, r, color) {
  c.save()
  c.translate(x, y)
  c.rotate(rnd(0, TAU))
  c.scale(r, r * rnd(0.42, 0.86))
  c.beginPath()
  c.moveTo(-1, 0)
  c.quadraticCurveTo(-0.47, -1, 1, -0.28)
  c.lineTo(0.78, 0)
  c.lineTo(1, 0.26)
  c.quadraticCurveTo(-0.24, 0.92, -1, 0)
  c.fillStyle = color
  c.fill()
  c.restore()
}
function flower(x, y, r, col) {
  c.save()
  c.translate(x, y)
  c.rotate(rnd(0, TAU))
  c.scale(r, r * rnd(0.64, 1.06))
  for (let j = 0; j < 5; j++) {
    c.rotate(TAU / 5)
    const h = rnd(0.87, 1.08)
    c.fillStyle = j === 2 && rnd() < 0.4 ? '#fff1e9' : col
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-0.43, -0.27, -0.53, -h, -0.1, -h)
    c.lineTo(0.01, -h + 0.11)
    c.lineTo(0.11, -h)
    c.bezierCurveTo(0.56, -h, 0.37, -0.2, 0, 0)
    c.fill()
    if (r > 11) {
      path(
        [
          [0, -0.08],
          [-0.08, -0.5],
          [0.07, -0.24],
          [0.16, -0.64],
          [0.15, -0.18],
        ],
        '#db537c3a',
      )
    }
  }
  oval(0, 0, 0.24, 0.23, '#d05d77aa')
  for (let j = 0; j < 8; j++) {
    c.rotate(PI / 4)
    if (r > 12)
      path(
        [
          [0, 0],
          [0, -0.32],
        ],
        '#b55252',
        0.021,
      )
    oval(0, r > 12 ? -0.32 : -0.13, 0.043, 0.043, '#ffd485')
  }
  c.restore()
}
function puff(x, y, r, palette, count = 52, alpha = 1) {
  const prev = c.globalAlpha
  c.globalAlpha *= alpha
  wash(x, y, r, r * 0.66, pick(palette), 0.19, 0.32)
  for (let j = 0; j < count; j++) {
    const a = rnd(0, TAU),
      d = r * Math.sqrt(rnd()),
      u = x + Math.cos(a) * d,
      v = y + Math.sin(a) * d * 0.74
    const s = r * rnd(0.041, 0.24)
    c.globalAlpha = prev * alpha * rnd(0.31, 0.95)
    oval(u, v, s, s * rnd(0.48, 1), pick(palette), rnd(-1.5, 1.5))
  }
  c.globalAlpha = prev
}
function twig(x, y, len, angle, depth, thickness, palette = sakura, bark = '#673b49', close = false) {
  const tx = x + Math.cos(angle) * len,
    ty = y + Math.sin(angle) * len
  const mx = x + (tx - x) * rnd(0.38, 0.64),
    my = y + (ty - y) * 0.53 + len * rnd(-0.11, 0.15)
  brush(x, y, mx, my, thickness, bark)
  brush(mx, my, tx, ty, thickness * 0.82, bark)
  if (thickness > 7) brush(x, y - thickness * 0.29, mx, my - thickness * 0.23, thickness * 0.16, '#f2c19450')
  if (depth > 0) {
    twig(
      tx,
      ty,
      len * rnd(0.64, 0.87),
      angle + rnd(-0.64, 0.02),
      depth - 1,
      thickness * 0.65,
      palette,
      bark,
      close,
    )
    twig(
      tx,
      ty,
      len * rnd(0.56, 0.81),
      angle + rnd(0.18, 0.9),
      depth - 1,
      thickness * 0.57,
      palette,
      bark,
      close,
    )
    if (depth > 2)
      twig(
        mx,
        my,
        len * 0.49,
        angle + pick([-1, 1]) * rnd(0.6, 1.1),
        depth - 2,
        thickness * 0.38,
        palette,
        bark,
        close,
      )
  } else {
    const r = close ? rnd(23, 51) : rnd(22, 70)
    puff(tx, ty, r, palette, 37, 0.9)
    if (close) {
      for (let j = 0; j < 5; j++) {
        const u = tx + rnd(-0.86, 0.86) * r,
          v = ty + rnd(-0.85, 0.85) * r
        path(
          [
            [tx, ty],
            [u, v],
          ],
          '#934358',
          1.35,
        )
        if (j === 0) oval(u, v, 4, 8, '#ce556f', angle)
        else flower(u, v, rnd(8, 24), pick(palette))
      }
    }
  }
}
function grove(y, height, pal = sakura) {
  for (let j = 0; j < 96; j++) {
    const x = rnd(0, W),
      dy = rnd(0.2, 1) * height
    path(
      [
        [x, y],
        [x + rnd(-4, 4), y - dy],
      ],
      '#65445499',
      rnd(1, 4),
    )
    puff(x, y - dy, dy * rnd(0.4, 1), pal, 25, 0.81)
  }
}
function water(y, colors, reflectionX, shine) {
  // Ripples borrow color from the opposite bank, in broken mirrored strips.
  const copy = paintSurface(c.canvas.width, c.canvas.height)
  copy.getContext('2d').drawImage(c.canvas, 0, 0)
  const s = copy.width / W
  rect(0, y, W, H - y, fade(y, H, colors))
  for (let j = 0; j < 405; j += 2) {
    c.globalAlpha = 0.48 * (1 - j / 405)
    const dx = rnd(-3, 3) * (1 + 0.012 * j)
    c.drawImage(copy, 0, (y - 2 - j * 0.93) * s, copy.width, 3 * s, dx, y + j, W, 2.2)
  }
  c.globalAlpha = 1
  for (let i = 0; i < 3300; i++) {
    const u = rnd(-55, W),
      v = rnd(y, H),
      w = rnd(3, 80)
    rect(u, v, w, rnd(0.38, 2.95), pick(['#fffdf144', '#faefec5a', '#628c9e29', '#fff8e68b']))
  }
  for (let j = 0; j < 550; j++) {
    const v = rnd(y, H),
      a = 28 + (v - y) * 0.24
    const u = reflectionX + (rnd() + rnd() - 1) * a
    rect(u, v, rnd(2, 43), rnd(0.7, 3.7), shine)
  }
}
function boat(x, y, k, color, white = false) {
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  oval(0, 8, 98, 3, '#47567644')
  path(
    [
      [-83, -11],
      [-18, -4],
      [76, -11],
      [53, 3],
      [-60, 3],
    ],
    color,
  )
  rect(-38, -22, 68, 17, '#fff1d4')
  rect(-43, -24, 80, 4, color)
  for (let i = 0; i < 6; i++) rect(-33 + 10 * i, -19, 7, 8, color)
  if (white) {
    rect(3, -43, 2, 24, color)
    path(
      [
        [3, -42],
        [23, -38],
        [3, -33],
      ],
      '#ce4755',
    )
  }
  c.restore()
}
function pagoda(x, y, scale) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const ink = '#31495a'
  rect(-2, -362, 4, 113, ink)
  for (let j = 0; j < 8; j++) oval(0, -337 + 6 * j, 4 + j * 0.76, 2.4, '#795749')
  for (let j = 0; j < 5; j++) {
    let h = -247 + 50 * j,
      r = 65 + 11 * j
    rect(-r * 0.54, h, r * 1.08, 52, '#a15049')
    for (let i = -3; i <= 3; i++) {
      let x = i * r * 0.141
      rect(x - 4, h + 4, 9, 39, '#ffe2b9')
      rect(x - 4, h + 9, 8, 22, '#55515a')
    }
    rect(-r * 0.67, h + 30, r * 1.34, 4, ink)
    for (let i = -6; i <= 6; i++) rect((r * i) / 10, h + 21, 1.8, 10, ink)
    rect(-r * 0.62, h + 22, r * 1.24, 2, ink)
    path(
      [
        [-r, h - 18],
        [-r * 0.73, h - 13],
        [-r * 0.29, h - 27],
        [0, h - 42],
        [r * 0.29, h - 27],
        [r * 0.73, h - 13],
        [r, h - 18],
        [r * 0.76, h],
        [-r * 0.76, h],
      ],
      ink,
    )
    path(
      [
        [-r, h - 18],
        [-r * 0.73, h - 13],
        [0, h - 40],
        [r * 0.73, h - 13],
        [r, h - 18],
      ],
      '#94a39c',
      2.4,
    )
    for (let i = -8; i <= 8; i++)
      path(
        [
          [(r * i) / 19, h - 24],
          [(r * i) / 11, h - 4],
        ],
        '#f9d8a344',
        1.2,
      )
    for (let side of [-1, 1]) oval(r * side, h - 18, 3, 4, '#e2a554')
  }
  c.restore()
}
function lake() {
  rect(0, 0, W, H, fade(0, 881, ['#7dbbc9', '#cde3e4', '#fff4da', '#fbd3bd']))
  clouds(38, 60, 660, '#fff9ed')
  halo(549, 598, 326, '#fff7caec')
  oval(544, 576, 60, 60, '#fff9de')
  for (let i = 0; i < 4; i++)
    ridge(630 + i * 51, 93 - i * 11, ['#abbec985', '#82a6b38f', '#779a9bb2', '#506f77'][i])
  birds(415, 482, 6, '#546d78')
  pagoda(726, 826, 0.94)
  grove(836, 63, ['#cea4ad', '#f5c3c1', '#ffe7dc', '#799496'])
  rect(0, 824, W, 22, '#546e76')
  grove(843, 25)
  water(845, ['#83b4bd', '#8bc3ce', '#c2d9dc', '#e6c7cc'], 529, '#fff4c59c')
  boat(358, 1021, 0.74, '#4c5967', true)
  boat(830, 931, 0.32, '#616277')
  twig(-35, 369, 255, -0.71, 5, 38, sakura, '#603f49', true)
  twig(-21, 136, 236, 0.37, 4, 24, sakura, '#684551', true)
  twig(-8, 923, 181, -0.86, 4, 22, sakura, '#663e49', true)
  twig(1061, 1322, 151, -2.44, 4, 19, sakura, '#684354', true)
}

function roof(x, y, r) {
  path(
    [
      [x - r, y - 22],
      [x - r * 0.74, y - 29],
      [x - r * 0.49, y - 74],
      [x + r * 0.49, y - 74],
      [x + r * 0.74, y - 29],
      [x + r, y - 22],
      [x + r * 0.85, y],
      [x - r * 0.85, y],
    ],
    '#4c7471',
  )
  for (let j = -25; j <= 25; j++) {
    const u = j / 25
    path(
      [
        [x + u * r * 0.49, y - 71],
        [x + u * r * 0.76, y - 25],
        [x + u * r * 0.92, y - 17],
      ],
      pick(['#416060', '#658f87', '#b8c39d']),
      2,
    )
  }
  path(
    [
      [x - r * 0.99, y - 18],
      [x - r * 0.78, y - 11],
      [x + r * 0.78, y - 11],
      [x + r * 0.99, y - 18],
    ],
    '#395359',
    8,
  )
  path(
    [
      [x - r * 0.59, y - 79],
      [x - r * 0.46, y - 73],
      [x + r * 0.46, y - 73],
      [x + r * 0.59, y - 79],
    ],
    '#3b6160',
    7,
  )
  rect(x - r * 0.86, y, r * 1.72, 9, '#283e49')
  for (let j = -6; j <= 6; j++) rect(x + r * j * 0.13 - 4, y, 8, 15, '#8c674d')
}
function dorm() {
  const gray = '#807973',
    ink = '#574e4e',
    teal = '#466968'
  rect(0, 638, W, 351, '#e2d5b8')
  rect(0, 627, W, 21, teal)
  rect(0, 645, W, 13, gray)
  for (let i = -6; i <= 6; i++) {
    const u = 512 + i * 88
    rect(u - 33, 658, 5, 255, gray)
    for (let j = 0; j < 3; j++) {
      const y = 685 + j * 88
      rect(u - 22, y - 5, 46, 63, '#efe0c4')
      rect(u - 18, y, 38, 56, ink)
      rect(u - 13, y + 6, 28, 46, teal)
      rect(u - 19, y + 24, 39, 3, '#f9dec2')
      rect(u - 1, y, 2, 56, '#ffeed8')
      rect(u - 24, y + 56, 50, 4, gray)
    }
  }
  for (let i = -1; i <= 1; i += 2) {
    const x = 512 + i * 313
    rect(x - 111, 577, 222, 333, '#d6c6a7')
    roof(x, 578, 143)
    for (let j = -2; j <= 2; j++) {
      rect(x + 35 * j - 11, 610, 22, 61, ink)
      rect(x + 35 * j - 9, 616, 6, 51, '#88a3a2')
    }
  }
  rect(367, 555, 290, 386, '#dfcca9')
  rect(393, 541, 238, 131, '#995a4b')
  for (let j = -4; j <= 4; j++) {
    const x = 512 + 24 * j
    rect(x - 7, 567, 16, 83, '#324e56')
    for (let k = 1; k <= 3; k++) rect(x - 7, 562 + k * 18, 15, 1.8, '#cdb985')
  }
  roof(512, 545, 170)
  roof(512, 672, 190)
  rect(361, 695, 302, 241, '#decaaa')
  for (let i = 0; i < 25; i++) rect(360, 701 + i * 10, 304, 1, '#9b806942')
  for (let j = -2; j <= 2; j++) {
    const x = 512 + j * 54
    rect(x - 14, 723, 28, 53, gray)
    rect(x - 12, 727, 24, 45, ink)
    for (let i = -1; i <= 1; i++) rect(x + i * 6, 727, 1.6, 46, '#ede6c7')
  }
  rect(363, 787, 298, 9, '#aa886c')
  for (let j = -1; j <= 1; j++) {
    const x = 512 + j * 97
    c.beginPath()
    c.arc(x, 846, 35, PI, 2 * PI)
    c.lineTo(x + 35, 946)
    c.lineTo(x - 35, 946)
    c.fillStyle = '#393847'
    c.fill()
    rect(x - 24, 854, 49, 76, '#6f5950')
    rect(x - 15, 869, 30, 58, '#c7afa0')
  }
  for (let j = 0; j < 4; j++) {
    let x = 366 + j * 97
    rect(x - 8, 797, 17, 148, '#f9e7bf')
    rect(x + 7, 797, 6, 148, '#9d8174')
    rect(x - 11, 916, 25, 23, gray)
  }
}
function stairs() {
  for (let i = 0; i < 23; i++) {
    const y = 934 + i * 8 + 0.75 * i * i,
      dx = 138 + i * 9 + 0.77 * i * i
    rect(512 - dx, y, 2 * dx, 10 + 1.6 * i, pick(['#b8a79d', '#c7b6a2', '#c8ac9d']))
    rect(512 - dx, y, 2 * dx, 3 + 0.44 * i, '#f3d9bc')
    rect(512 - dx, y + 3 + 0.44 * i, 2 * dx, 2 + 0.09 * i, '#8e77776e')
    for (let j = 0; j < 8; j++) rect(rnd(512 - dx, 512 + dx), y + 2, rnd(4, 22), rnd(1, 3), '#ffffff44')
  }
  for (let d of [-1, 1]) {
    const x = 512 + 145 * d
    path(
      [
        [x, 933],
        [x + 30 * d, 920],
        [x + 509 * d, 1358],
        [x + 343 * d, 1321],
      ],
      '#897773',
    )
    brush(x, 931, x + 488 * d, 1390, 22, '#fae8c7')
    for (let i = 0; i < 10; i++) {
      let t = (i / 10) ** 1.46,
        x = 512 + d * (157 + t * 401),
        y = 933 + t * 373,
        s = 0.58 + t * 1.42
      rect(x - 12 * s, y - 64 * s, 24 * s, 84 * s, '#978a7e')
      rect(x - 12 * s, y - 64 * s, 13 * s, 84 * s, '#ead1ac')
      rect(x - 16 * s, y - 64 * s, 32 * s, 6 * s, '#ffebca')
      oval(x, y - 75 * s, 10 * s, 12 * s, '#bcaa8e')
    }
  }
}
function campus() {
  rect(0, 0, W, H, fade(0, 1150, ['#91c6c6', '#ecf3df', '#fff3d4', '#f4c59b']))
  clouds(56, 0, 730, '#fffef4')
  ridge(718, 85, '#81978a')
  dorm()
  rect(0, 935, W, 600, '#998977')
  for (let j = 0; j < 60; j++)
    puff(
      pick([rnd(0, 268), rnd(756, 1033)]),
      rnd(717, 1033),
      rnd(38, 118),
      ['#435e5e', '#608474', '#b1af75', '#8a9b7b'],
      49,
    )
  stairs()
  for (let d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = 512 + d * (274 + j * 123)
      const y = 1008 + j * 113
      const bark = pick(['#563847', '#59444b', '#6b4c48'])
      brush(x, y, x - 22 * d, y - 350, 28 + j * 29, bark)
      twig(x - 22 * d, y - 329, 185 + j * 48, -PI / 2 - d * 0.24, 4, 26 + j * 19, sakura, bark)
      twig(x - 22 * d, y - 277, 145 + j * 23, -PI / 2 + d * 0.79, 4, 21 + j * 18, sakura, bark)
    }
  }
  for (let j = 0; j < 36; j++) {
    let x = pick([rnd(-70, 219), rnd(814, 1050)])
    puff(x, rnd(0, 593), rnd(61, 139), sakura, 73, 0.88)
  }
  const state = seed
  for (let d of [-1, 1])
    for (let j = 0; j < 48; j++) {
      const f = rnd()
      puff(
        512 + d * (274 + 266 * f + rnd(-45, 50)),
        1000 + 249 * f,
        rnd(14, 49),
        ['#596657', '#b0a36e', '#778a64', '#d29c84'],
        21,
        0.9,
      )
    }
  seed = state
  twig(1033, 352, 156, -2.5, 4, 19, sakura, '#8c5653', true)
  twig(-25, 540, 148, -0.79, 4, 21, sakura, '#805258', true)
  halo(299, 470, 310, '#fff5b5ed')
  oval(299, 470, 42, 42, '#fffbe0')
  for (let j = 0; j < 27; j++) {
    let x = rnd(329, 1108),
      y = rnd(703, 1208)
    path(
      [
        [298, 468],
        [x, y],
        [x + rnd(3, 80), y + 22],
      ],
      '#fff9c519',
    )
  }
  for (let j = 0; j < 460; j++) petal(rnd(0, W), rnd(917, 1376), rnd(2, 10), pick(sakura))
  birds(692, 352, 3, '#676465')
}
function bridge() {
  rect(0, 0, W, H, fade(0, 890, ['#8cb4d0', '#e1d2d6', '#ffd1a2', '#ed9480']))
  clouds(42, 0, 704, '#ffefe2')
  halo(359, 548, 302, '#fff1b5')
  oval(359, 548, 75, 75, '#fff7d2')
  for (let j = 0; j < 3; j++) ridge(675 + j * 82, 67, ['#968fa879', '#928ca4a9', '#817a93'][j])
  for (let i = 0; i < 110; i++) {
    const x = rnd(-10, W),
      y = rnd(665, 854),
      w = rnd(10, 59)
    rect(x, y, w, 875 - y, pick(['#786583', '#455d7e', '#8a778a', '#666887']) + 'a2')
    rect(x, y, w * 0.29, 875 - y, '#ffcdac70')
    for (let j = 0; j < 9; j++) rect(x + w * 0.64, y + 11 * j, w * 0.21, 2, '#ffdda191')
  }
  // The river skyline and a distant broadcast tower.
  path(
    [
      [777, 755],
      [787, 408],
      [799, 744],
    ],
    '#675e79',
  )
  rect(786, 366, 2, 110, '#635875')
  for (let j = 0; j < 3; j++) oval(787, 473 + j * 9, 13 + j * 5, 6, '#6a5e77')
  birds(506, 427, 7, '#535069')
  water(872, ['#b48084', '#e5a591', '#a5adbe', '#6092a7'], 353, '#fff5bcbb')
  const dy = (x) => 764 - 0.131 * x
  function pt(x, h) {
    return [x, dy(x) + h * (0.54 + 0.00069 * x)]
  }
  const steel = '#344f68',
    sun = '#d58767'
  for (let x of [81, 236, 429, 690, 1031]) {
    const y = pt(x, 101)[1],
      w = 10 + x * 0.018,
      h = 891 + x * 0.075
    path(
      [
        [x - w, y],
        [x + w, y],
        [x + w * 1.52, h],
        [x - w * 1.45, h],
      ],
      '#665f71',
    )
    path(
      [
        [x - w, y],
        [x, y],
        [x - w * 0.21, h],
        [x - w * 1.34, h],
      ],
      '#c28571',
    )
    rect(x - w * 1.5, y, 3 * w, 8, '#283d54')
    rect(x - 2 * w, h, 4 * w, 7, '#62536b')
    for (let j = 0; j < 21; j++)
      rect(x - w * 1.1 + rnd(-11, 12), h + 10 + j * 4, rnd(5, 2.4 * w), 2, '#764f625e')
  }
  for (let x = -20; x < 1044; ) {
    const step = 32 + x * 0.059,
      u = x + step * 0.5,
      v = x + step
    path([pt(x, 105), pt(u, 13), pt(v, 105), pt(v, 12), pt(u, 105), pt(x, 13)], steel, 2.6 + x * 0.004)
    path([pt(x, 21), pt(x, 103)], steel, 3 + x * 0.003)
    path([pt(x, 109), pt(u, 93), pt(v, 106)], sun, 1.3)
    x = v
  }
  for (let [y, h, col] of [
    [11, 13, steel],
    [8, 3, '#f1b48b'],
    [98, 13, steel],
    [110, 3, sun],
    [120, 7, steel],
  ]) {
    path([pt(-10, y), pt(1040, y), pt(1040, y + h), pt(-10, y + h)], col)
  }
  for (let x = 0; x < W; x += 11) path([pt(x, 0), pt(x, 12)], steel, 1.2)
  path([pt(0, 0), pt(1030, 0)], steel, 2)
  for (let x = 0; x < W; x += 88) {
    path([pt(x, 8), pt(x, -30), pt(x + 4, -36), pt(x + 13, -36)], steel, 2)
    oval(...pt(x + 13, -36), 3, 2, '#ffefba')
  }
  // Stone bridgehead with tall paired openings and projecting tiled cornices.
  c.save()
  c.translate(869, dy(869))
  rect(-59, -141, 115, 280, '#b97e68')
  rect(-59, -141, 77, 280, '#e2ad81')
  for (let i = 0; i < 29; i++) rect(-59, -132 + i * 9, 77, 1, '#81566455')
  for (let i = 0; i < 4; i++) rect(-51 + 18 * i, -107, 10, 88, '#654d54')
  for (let i = 0; i < 2; i++) rect(29 + i * 12, -107, 7, 88, '#604b56')
  rect(-71, -143, 138, 14, '#543e4c')
  rect(-66, -132, 128, 6, '#f1ba80')
  rect(-61, -165, 117, 22, '#A46D59')
  rect(-61, -165, 77, 21, '#ffcb94')
  for (let i = 0; i < 9; i++) rect(-56 + i * 13, -161, 6, 10, '#563d4d')
  path(
    [
      [-78, -175],
      [-13, -207],
      [73, -172],
      [61, -165],
      [-66, -165],
    ],
    steel,
  )
  rect(-64, -9, 122, 12, '#734c52')
  rect(-64, 7, 122, 7, '#f3b881')
  rect(-66, 126, 127, 15, '#79535c')
  c.restore()
  boat(640, 1034, 1.04, '#3b4763', true)
  boat(262, 946, 0.41, '#614c5a')
  twig(1099, 471, 283, -2.02, 5, 33, sakura, '#693b4c', true)
  twig(1062, 112, 208, 3.05, 4, 24, sakura, '#5b4154', true)
  twig(-76, 1387, 210, -0.75, 4, 24, sakura, '#634157', true)
}

function lantern(x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  const pole = '#231d35'
  rect(-6, -154, 12, 156, pole)
  rect(-11, -36, 22, 36, pole)
  rect(-18, -10, 36, 14, pole)
  rect(-17, -172, 34, 15, pole)
  halo(0, -202, 130, '#f77034a6')
  rect(-26, -236, 52, 67, '#ffce76')
  rect(-18, -232, 28, 60, '#fff6cc')
  for (let j of [-25, 10, 24]) rect(j, -238, 4, 72, '#603740')
  path(
    [
      [-39, -236],
      [-18, -248],
      [0, -267],
      [18, -248],
      [39, -236],
    ],
    pole,
  )
  rect(-39, -239, 78, 6, pole)
  oval(0, -261, 6, 6, pole)
  halo(-3, -201, 76, '#ffe181b9')
  halo(0, 0, 118, '#fd995e79')
  c.restore()
}
function moonlit() {
  rect(0, 0, W, H, fade(0, 1158, ['#101a39', '#1b365c', '#486089', '#cd8d9b']))
  clouds(32, 268, 708, '#b0adcc')
  for (let j = 0; j < 475; j++) {
    const x = rnd(0, W),
      y = rnd(12, 658)
    oval(x, y, rnd(0.4, 1.9), 1.2, '#fff5daae')
  }
  halo(761, 163, 182, '#fff2ca6b')
  oval(761, 163, 62, 62, '#ffefd4')
  wash(755, 166, 60, 54, '#e4aa84', 0.044)
  for (let j = 0; j < 3; j++) ridge(695 + j * 77, 72, ['#475278', '#39365a', '#282845'][j])
  grove(884, 70, ['#605072', '#99587a', '#9c6281'])
  for (let i = 0; i < 97; i++) {
    let x = rnd(0, 1024),
      y = rnd(842, 882)
    oval(x, y, rnd(1, 4), 2, '#ffc984')
    halo(x, y, 14, '#ffbd7080')
  }
  water(890, ['#354369', '#262f55', '#1c2540', '#685674'], 640, '#fff8d470')
  rect(0, 890, W, 540, '#14234677')
  path(
    [
      [124, 1520],
      [35, 1074],
      [259, 984],
      [905, 900],
      [1024, 897],
      [1024, 1594],
    ],
    '#1b2238',
  )
  const way = []
  for (let j = 0; j < 64; j++) {
    let f = j / 62
    const x = 871 - 530 * Math.sin(f * 2.82),
      y = 904 + 510 * f * f,
      w = 43 + 419 * f ** 2
    way.push([x, y, w])
    if (!j) continue
    const [u, v, r] = way[j - 1]
    path(
      [
        [u - r, v - 1],
        [u + r, v - 1],
        [x + w, y + 1],
        [x - w, y + 1],
      ],
      pick(['#6b5772', '#826478', '#655771', '#856276']),
    )
    path(
      [
        [x - w, y],
        [x + w, y],
      ],
      '#ffc3995e',
      rnd(0.6, 3),
    )
    let a = j % 2 ? 0.53 : 0.24
    path(
      [
        [x - w + a * 2 * w, y],
        [u - r + a * 2 * r, v],
      ],
      '#231b39',
      1,
    )
  }
  for (let j = 5; j <= 60; j += 9) {
    const [x, y, w] = way[j]
    lantern(x + w + 18, y, 0.115 + j * 0.016)
  }
  for (let j = 0; j < 4; j++) {
    let x = 971 - j * 113,
      y = 1198 - j * 73
    const pal = j % 2 ? nightFlowers : ['#955578', '#ae5f76', '#ed9384', '#e3798a', '#efadaa']
    brush(x, y, x - 33, 745, 68 - j * 17, '#1b1932')
    twig(x - 32, 763, 144 + j * 21, -1.63, 4, 38, pal, '#31233f')
    halo(x - 68, 696, 147, '#ffa36075')
  }
  brush(106, 1283, 218, 824, 149, '#14152b')
  brush(218, 834, 135, 530, 95, '#171329')
  twig(203, 784, 239, -0.85, 5, 71, nightFlowers, '#24182e')
  twig(143, 561, 239, -1.37, 5, 61, nightFlowers, '#291934')
  brush(153, 789, 92, 680, 54, '#201730')
  twig(92, 683, 223, -1.89, 4, 51, nightFlowers, '#251c38')
  twig(-41, 262, 174, -0.72, 4, 22, nightFlowers, '#321831', true)
  twig(1067, 529, 160, -2.9, 4, 22, nightFlowers, '#331932', true)
  halo(231, 727, 284, '#ff8f596e')
  halo(582, 802, 215, '#ffac665e')
  const held = seed
  for (let j = 0; j < 66; j++) {
    const x = rnd(604, 1108),
      y = 965 + (x - 584) * 0.648 + rnd(-38, 19)
    puff(x, y, rnd(19, 78), ['#141931', '#1b1c38', '#512d49', '#322944'], 23, 0.74)
  }
  seed = held
  lantern(240, 1155, 1.28)
  for (let j = 0; j < 349; j++) petal(rnd(0, W), rnd(260, 1390), rnd(2, 9), pick(nightFlowers))
}
function text(s, x, y, size, color, font = '"STSong","Songti SC",SimSun,serif', spacing = 0) {
  c.save()
  c.font = size + 'px ' + font
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const letters = Array.from(s),
    w = letters.map((l) => c.measureText(l).width)
  if (!spacing) c.fillText(s, x, y)
  else {
    x -= (w.reduce((a, b) => a + b, 0) + spacing * (letters.length - 1)) / 2
    letters.forEach((l, i) => {
      if (size >= 38) {
        c.lineWidth = 0.72
        c.strokeStyle = color
        c.strokeText(l, x + w[i] / 2, y)
      }
      c.fillText(l, x + w[i] / 2, y)
      x += spacing + w[i]
    })
  }
  c.restore()
}
function lettering(i) {
  const night = i === 3,
    ink = night ? '#ffe9d2' : ['#293d53', '#344342', '#5c3a49'][i],
    accent = night ? '#f4bb99' : '#a2505b'
  const [city, title, a, b, en] = issues[i]
  const x = [857, 510, 160, 341][i],
    y = [144, 111, 136, 131][i]
  const kai = '"STKaiti","KaiTi","Kaiti SC",serif'
  const pos = x + (i === 2 ? 81 : -79)
  for (let j = 0; j < 4; j++) text(title[j], x, y + 38 + j * 89, 85, ink, kai)
  for (let j = 0; j < 2; j++) text(city[j], pos, y + 27 + j * 49, 44, ink, kai)
  rect(pos - 22, y + 125, 44, 76, '#b04449')
  for (let j = 0; j < 2; j++) text('武汉'[j], pos, y + 148 + j * 32, 31, '#fff3d6', kai)
  const page = night ? '#131e36' : '#fff9ec'
  rect(0, 1106, W, 501, fade(1106, 1428, [page + '00', page + '46', page + 'e8', page]))
  rect(0, 1428, W, 180, page)
  text(a, 512, 1341, 41, ink, undefined, 5)
  text(b, 512, 1404, 41, ink, undefined, 5)
  const line = night ? '#edc3918a' : '#ac80647a'
  rect(86, 1470, 852, 1.3, line)
  text('0' + (i + 1), 128, 1519, 37, accent, 'Georgia,serif', 3)
  rect(178, 1505, 1.4, 28, line)
  text(en, 355, 1520, 20, ink, 'Georgia,serif', 4.6)
  text('Sakura', 809, 1513, 55, accent, '"Monotype Corsiva","Segoe Script",cursive')
  c.strokeStyle = page
  c.lineWidth = 44
  c.strokeRect(0, 0, W, H)
  c.strokeStyle = line
  c.lineWidth = 1.5
  c.strokeRect(32, 32, W - 64, H - 64)
}
function grain() {
  const w = c.canvas.width,
    h = c.canvas.height
  const data = c.getImageData(0, 0, w, h),
    pixels = data.data,
    old = new Uint8ClampedArray(pixels)
  // Multiple scales of pigment granulation and a broken wet edge on rough paper.
  const field = new Float32Array(512 * 512)
  for (let i = 0; i < field.length; i++) field[i] = rnd(-1, 1)
  function noise(x, y) {
    let i = x | 0,
      j = y | 0,
      u = x - i,
      v = y - j,
      k = (i & 511) + 512 * (j & 511)
    const a = field[k],
      b = field[(k + 1) & 262143],
      d = field[(k + 512) & 262143],
      e = field[(k + 513) & 262143]
    return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const off = 4 * (y * w + x),
        fine = rnd(-1, 1)
      const a = noise(x * 0.25, y * 0.25),
        b = noise(x * 0.052, y * 0.052),
        f = noise(x * 0.009, y * 0.009)
      const dx = Math.round(a * 1.6 + b * 1.6 + fine * 0.75),
        dy = Math.round(noise(y * 0.18, x * 0.18) * 2 + fine * 0.74 + b * 1.8)
      const k = off + 4 * (dx + w * dy)
      if (x < 6 || y < 6 || x >= w - 6 || y >= h - 6) continue
      const light = fine * 9 + a * 4 + b * 6 + f * 8
      for (let ch = 0; ch < 3; ch++)
        pixels[off + ch] = old[k + ch] * 0.58 + old[off + ch] * 0.22 + old[k + 4 * w + ch] * 0.2 + light
    }
  c.putImageData(data, 0, 0)
}
function paintSurface(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h)
  const surface = document.createElement('canvas')
  surface.width = w
  surface.height = h
  return surface
}
export function makePrint(i) {
  seed = 15602 + i * 785
  const sheet = paintSurface(1536, 2400)
  c = sheet.getContext('2d', { willReadFrequently: true })
  c.scale(1.5, 1.5)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  ;[lake, campus, bridge, moonlit][i]()
  for (let j = 0; j < 168; j++) petal(rnd(0, W), rnd(84, 1293), rnd(2, 11), pick(sakura))
  grain()
  const x = [857, 510, 160, 341][i]
  const washColor = ['#fff8e2d9', '#fff9e6db', '#ffe9d9bc', '#182542ee'][i]
  for (let j = 0; j < 3; j++) halo(x, 164 + j * 131, 222, washColor)
  lettering(i)
  return sheet.transferToImageBitmap?.() ?? sheet
}

// The East Lake vignette uses the same brushwork as the magazine, without poster lettering.
export function ticketScene(canvas) {
  c = canvas.getContext('2d', { willReadFrequently: true })
  seed = 4971
  c.save()
  c.scale(canvas.width / W, canvas.height / 900)
  rect(0, 0, W, 900, fade(0, 619, ['#8fc0d5', '#fff5e0', '#f1bcb8']))
  clouds(24, 22, 438, '#fff9ec')
  halo(638, 325, 142, '#fff6bce6')
  oval(635, 316, 44, 44, '#fff8d8')
  for (let j = 0; j < 3; j++) ridge(383 + j * 41, 67 - j * 11, ['#a4aebe8f', '#7798a4b4', '#5d8386'][j])
  pagoda(755, 492, 0.84)
  grove(510, 57, ['#ce9198', '#f6c6c4', '#ffe9d6', '#739091'])
  water(510, ['#94c4c8', '#add5d1', '#6e97af'], 614, '#fff7c6c9')
  birds(551, 244, 4, '#526e81')
  boat(813, 599, 0.42, '#605368', true)
  path(
    [
      [0, 540],
      [1040, 735],
      [1040, 920],
      [0, 920],
    ],
    '#b3a0a0',
  )
  path(
    [
      [0, 610],
      [1040, 760],
      [1040, 920],
      [0, 920],
    ],
    '#726b79',
  )
  for (let i = 0; i < 158; i++) {
    const x = rnd(0, W),
      y = rnd(794, 913)
    brush(x, y, x + rnd(6, 153), y + rnd(-3, 8), rnd(1, 6), pick(['#ffd7c0b0', '#eebccb81', '#fff0dd67']))
  }
  for (let i = 0; i < 21; i++) {
    const x = 40 * i + 280,
      y = 620 + 0.106 * x
    rect(x, y - 65, 4, 65, '#456065')
    oval(x + 2, y - 65, 5, 5, '#385266')
  }
  path(
    [
      [240, 582],
      [1030, 664],
    ],
    '#526775',
    5,
  )
  for (let j = 0; j < 12; j++) {
    let x = j * 33
    brush(x, 676 - j * 6, x + 22, 188, 27, '#58404d')
    puff(x, 273, 156, sakura, 88)
  }
  twig(-19, 412, 284, -0.77, 5, 53, sakura, '#5c434c', true)
  twig(-11, 50, 322, 0.01, 4, 37, sakura, '#654553', true)
  twig(1041, 171, 141, -2.83, 4, 22, sakura, '#775268', true)
  twig(-21, 872, 133, -0.98, 4, 22, sakura, '#724151', true)
  // Painted three-quarter view of the double-decker.
  c.save()
  c.translate(214, 432)
  oval(249, 343, 302, 23, '#33223e72')
  const shell = '#c25475',
    ink = '#343848',
    glaze = '#475e71',
    vanilla = '#fff0d6'
  const panel = (x, y, w, h, r, col) => {
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  for (let x of [32, 184, 442]) {
    oval(x, 313, 35, 44, ink)
    oval(x, 313, 21, 28, vanilla)
    oval(x, 313, 12, 18, '#cf7881')
  }
  c.save()
  c.transform(1, -0.077, 0, 1, 123, 28)
  panel(0, 96, 390, 218, 13, shell)
  panel(0, 94, 390, 195, 12, '#ed8da3')
  rect(3, 104, 377, 8, vanilla)
  for (let i = 0; i < 7; i++) {
    let x = 12 + i * 53
    if (i === 1 || i === 4) {
      panel(x, 129, 48, 180, 4, vanilla)
      for (let k of [4, 26]) panel(x + k, 134, 18, 89, 3, ink)
      rect(x + 22, 131, 3, 176, '#b18e81')
    } else {
      panel(x, 129, 47, 99, 6, ink)
      rect(x + 5, 135, 36, 68, glaze)
      rect(x + 4, 145, 38, 4, vanilla)
      path(
        [
          [x + 6, 158],
          [x + 6, 190],
          [x + 34, 156],
        ],
        '#b5ced58c',
      )
    }
  }
  for (let x of [76, 320]) {
    oval(x, 308, 35, 42, ink)
    oval(x, 308, 23, 27, '#e9c8b0')
    oval(x, 308, 14, 17, '#a76174')
  }
  for (let i = 0; i < 8; i++) flower(rnd(134, 212), rnd(241, 278), rnd(4, 13), vanilla)
  panel(2, 0, 102, 103, 8, shell)
  for (let j = 0; j < 2; j++) rect(9 + 47 * j, 12, 39, 70, glaze)
  for (let j = 0; j < 6; j++) panel(112 + j * 46, 58, 31, 35, 4, '#93533c')
  for (let j = 0; j < 12; j++) rect(98 + 26 * j, 27, 4, 66, '#935f42')
  rect(98, 23, 288, 6, '#efd6a2')
  rect(98, 58, 288, 3, '#edbf87')
  for (let x of [142, 243, 338]) puff(x, 72, 31, sakura, 22)
  c.restore()
  c.transform(1, 0.106, 0, 1, 0, 12)
  panel(-11, 0, 151, 324, 20, '#e97894')
  panel(-13, 0, 156, 14, 7, vanilla)
  for (let j = 0; j < 2; j++) {
    panel(-2, 20 + j * 112, 133, 86 + j * 29, 7, ink)
    rect(4, 25 + j * 112, 121, 64 + j * 24, glaze)
    path(
      [
        [10, 28 + j * 112],
        [10, 86 + j * 112],
        [82, 28 + j * 112],
      ],
      '#b7dbdf8a',
    )
    rect(60, 22 + j * 112, 6, 76 + j * 25, ink)
  }
  panel(8, 103, 115, 30, 5, '#493246')
  text('东湖专线', 66, 119, 19, vanilla)
  rect(-5, 257, 139, 6, vanilla)
  for (let x of [10, 119]) {
    oval(x, 285, 14, 14, ink)
    oval(x, 285, 10, 10, '#ffecad')
  }
  panel(39, 281, 48, 23, 2, ink)
  rect(-8, 308, 144, 7, '#ffe4dc')
  c.restore()
  for (let j = 0; j < 198; j++) petal(rnd(0, W), rnd(75, 900), rnd(3, 11), pick(sakura))
  c.restore()
  grain()
}
