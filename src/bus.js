import {
  T,
  C,
  CONFIG,
  PI,
  TAU,
  group,
  mesh,
  box,
  cyl,
  rod,
  pipe,
  disk,
  ring,
  ball,
  mat,
  flat,
  ivory,
  gold,
  wood,
  warm,
  dark,
  texture,
  decal,
  print,
  random as R,
  pick,
  pool,
  glow,
  light,
  batch,
} from './kit.js'
import { blossom, vines } from './art.js'
import { plane, memo } from './kit.js'
export const paint = mat(C.bus, { metalness: 0.155, roughness: 0.28, emissive: '#501629' }),
  rose = mat('#e08ca4', { metalness: 0.23, roughness: 0.35 }),
  rubber = mat('#191826'),
  silver = mat('#cac5c4', { metalness: 0.68, roughness: 0.27 }),
  leather = mat('#ad5e44')

export const lamp = mat('#ffbd74', { emissive: '#ffac5b', emissiveIntensity: 1.2 })
function wheels(g, x, z) {
  const w = group(g, x, 0.564, z)
  pool(g, x, 0.014, z, 1.71, 1.01, '#0b0913', 1)
  disk(w, rubber, 0, 0, 0, 0.56, 0.32)
  ring(w, rubber, 0, 0, 0.138, 0.467, 0.088)
  ring(w, '#383343', 0, 0, 0.203, 0.451, 0.012)
  disk(w, silver, 0, 0, 0.172, 0.371, 0.091)
  disk(w, dark, 0, 0, 0.222, 0.298, 0.017)
  ring(w, ivory, 0, 0, 0.22, 0.342, 0.021)
  for (let i = 0; i < 12; i++) {
    let a = (TAU * i) / 12
    disk(w, silver, Math.sin(a) * 0.245, Math.cos(a) * 0.245, 0.232, 0.037, 0.034, 10)
  }
  disk(w, gold, 0, 0, 0.23, 0.204, 0.055)
  disk(w, rose, 0, 0, 0.258, 0.166, 0.035)
  decal(
    w,
    texture(128, 128, (c) => blossom(c, 64, 64, 62, '#fff3ee')),
    0,
    0,
    0.279,
    0.26,
    0.26,
  )
}
function glass(g, x, y, z, w, h) {
  const grad = memo('glassGlow', () =>
    texture(512, 384, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h)
      ;['#fff3bffa', '#ffcf78ba', '#ffbf5a63', '#fb852b25', '#90283360'].forEach((color, i) =>
        grad.addColorStop([0, 0.12, 0.33, 0.74, 1][i], color),
      )
      c.fillStyle = grad
      c.fillRect(0, 0, w, h)
      for (let j of [8, 137, 171, 483]) {
        c.fillStyle = '#ffffee1d'
        c.beginPath()
        c.moveTo(j, 0)
        c.lineTo(j + 23, 0)
        c.lineTo(j - 92, 384)
        c.lineTo(j - 115, 384)
        c.fill()
      }
    }),
  )
  return plane(
    g,
    memo('pane', () =>
      Object.assign(flat('#fff', { map: grad, transparent: true, depthWrite: false, side: T.DoubleSide }), {
        name: 'warmGlass',
      }),
    ),
    x,
    y,
    z,
    w,
    h,
  )
}
function chair(g, x, y, z, angle, padded = false) {
  const a = group(g, x, y, z)
  a.rotation.y = angle
  for (let X of [-0.168, 0.168])
    for (let Z of [-0.135, 0.135]) rod(a, gold, [X, 0.014, Z], [X * 0.85, 0.372, Z * 0.85], 0.021)
  box(a, padded ? leather : wood, 0, 0.387, 0, 0.489, 0.078, 0.418, 0.038)
  for (let X of [-0.192, 0.192]) rod(a, gold, [X, 0.373, -0.167], [X, 0.812, -0.209], 0.021)
  for (let j = 0; j < 2; j++)
    box(a, padded ? leather : wood, 0, 0.607 + 0.137 * j, -0.192 - j * 0.014, 0.485, 0.112, 0.068, 0.025)
}
function table(g, x, y, z) {
  cyl(g, gold, x, y + 0.046, z, 0.228, 0.067)
  cyl(g, gold, x, y + 0.356, z, 0.038, 0.65)
  cyl(g, gold, x, y + 0.656, z, 0.342, 0.054, 36)
  cyl(g, ivory, x, y + 0.691, z, 0.345, 0.045, 36)
  cyl(g, ivory, x + 0.143, y + 0.788, z, 0.05, 0.131, 16, 0.81)
}
function planter(g, x, y, z, flowers, r = 0.204) {
  cyl(g, ivory, x, y + 0.152, z, r, 0.288, 18, 0.72)
  cyl(g, gold, x, y + 0.262, z, r + 0.006, 0.024, 20)
  cyl(g, '#58373a', x, y + 0.302, z, r * 0.95, 0.016)
  for (let j = 0; j < 8; j++) {
    const X = x + R(-r, r) * 1.32,
      Z = z + R(-r, r),
      Y = y + R(0.408, 0.78)
    rod(g, '#65412e', [x, y + 0.265, z], [X, Y, Z], 0.011, 6)
    ball(g, C.leaf, (x + X) / 2, y + 0.394, (z + Z) / 2, 0.046, 0.133, 0.052).rotation.z = R(-1, 1)
    flowers(g, X, Y, Z, R(0.073, 0.108))
    flowers(g, X + 0.079, Y - 0.089, Z - 0.07, 0.065)
  }
}
function doors(s, x) {
  box(s, rubber, x, 1.49, 1.306, 1.161, 2.284, 0.041, 0.02)
  for (let k of [-1, 1]) {
    let dx = x + k * 0.268
    box(s, mat(C.cream, { emissive: 0x433131 }), dx, 1.503, 1.337, 0.513, 2.19, 0.066, 0.032)
    box(s, gold, dx, 1.865, 1.376, 0.409, 1.24, 0.031, 0.015)
    box(s, dark, dx, 1.865, 1.391, 0.369, 1.188, 0.025, 0.012)
    box(s, '#7f4b37', dx, 1.865, 1.402, 0.313, 1.121, 0.02, 0.01)
    glass(s, dx, 1.865, 1.415, 0.309, 1.111)
    box(s, gold, dx, 2.113, 1.428, 0.333, 0.025, 0.019)
    glow(s, dx, 2.213, 1.45, 0.612, 1.124, '#ffc35e', 0.22)
    for (let j = 0; j < 5; j++) box(s, gold, dx, 0.664 + j * 0.068, 1.377, 0.304, 0.013, 0.014)
    rod(s, gold, [dx - k * 0.164, 1.019, 1.398], [dx - k * 0.164, 1.246, 1.398], 0.022)
  }
  box(s, silver, x, 0.373, 1.367, 1.108, 0.068, 0.177, 0.026)
}
function front(g, L, B) {
  const f = group(g, -L / 2, 0, 0)
  f.name = 'headlights'
  f.rotation.y = -PI / 2
  box(f, rose, 0, 0.681, 0, B - 0.08, 0.586, 0.121, 0.06)
  box(f, silver, 0, 0.462, 0.084, B + 0.028, 0.133, 0.186, 0.065)
  box(f, ivory, 0, 1.186, 0.016, B - 0.154, 0.065, 0.07, 0.03)
  for (let x of [-0.887, 0.887]) {
    disk(f, gold, x, 0.844, 0.088, 0.224, 0.092)
    disk(f, dark, x, 0.844, 0.139, 0.184, 0.022)
    disk(f, warm, x, 0.844, 0.159, 0.153, 0.027)
    ring(f, ivory, x, 0.844, 0.172, 0.126, 0.014)
    glow(f, x, 0.844, 0.21, 1.71, 1.71, '#ffba59', 0.74)
    glow(f, x, 0.844, 0.23, 0.79, 0.79, '#ffefbe', 0.92)
    light(f, x, 0.734, 0.53, 0.954, 3.62, '#ffb36a')
    pool(f, x, 0.022, 1.293, 1.766, 4.396, '#ffc989', 0.448, true)
    disk(f, lamp, x * 1.231, 1.078, 0.086, 0.058, 0.04)
  }
  for (let i = 0; i < 4; i++) box(f, gold, 0, 0.784 + i * 0.078, 0.075, 0.901, 0.029, 0.043, 0.013)
  box(f, '#263345', 0, 0.568, 0.143, 0.721, 0.218, 0.05, 0.021)
  decal(
    f,
    texture(500, 120, (c) => print(c, '鄂 A · 0325', 250, 66, 90, '#ffd384')),
    0,
    0.569,
    0.171,
    0.67,
    0.16,
  )
  for (let x of [-1.15, 0, 1.15]) box(f, paint, x, 1.963, -0.047, 0.072, 1.455, 0.086, 0.032)
  glass(f, 0, 1.945, -0.006, 2.348, 1.39)
  for (let x of [-0.501, 0.501]) {
    rod(f, dark, [x + 0.318, 1.331, 0.024], [x - 0.184, 1.682, 0.024], 0.019)
    rod(f, rubber, [x + 0.051, 1.394, 0.027], [x - 0.359, 1.899, 0.027], 0.021)
  }
  box(f, gold, 0, 2.605, 0.022, 2.104, 0.445, 0.141, 0.069)
  box(f, '#3b2935', 0, 2.605, 0.073, 2.011, 0.372, 0.106, 0.05)
  decal(
    f,
    texture(1024, 164, (c) => print(c, '东湖 · 樱花专线', 512, 88, 136, '#ffde93', 'SimSun')),
    0,
    2.611,
    0.133,
    1.885,
    0.314,
  )
  for (let k of [-1, 1]) {
    pipe(
      f,
      gold,
      [
        [k * 1.163, 2.476, -0.127],
        [k * 1.573, 2.472, -0.069],
        [k * 1.59, 2.213, 0.054],
      ],
      0.025,
    )
    box(f, paint, k * 1.585, 2.094, 0.046, 0.21, 0.377, 0.114, 0.055)
  }
  box(f, dark, 0, 1.341, -0.244, 2.189, 0.142, 0.423, 0.06)
}
export function bus(scene, flowers) {
  const { length: L, width: B, x, z } = CONFIG.bus
  const g = group(scene, x, 0, z)
  g.name = 'bus'
  pool(g, 0, 0.013, 0, L * 1.48, B * 1.8, '#0a0612', 0.96)
  box(g, rubber, 0, 0.47, 0, L - 0.57, 0.38, B - 0.426, 0.123)
  box(g, paint, 0, 0.872, 0, L, 0.894, B, 0.169)
  box(g, rose, 0, 1.287, 0, L + 0.021, 0.113, B + 0.031, 0.054)
  box(g, gold, 0, 1.346, 0, L - 0.009, 0.032, B + 0.031, 0.015)
  box(g, wood, 0, 1.31, 0, L - 0.25, 0.025, B - 0.16)
  box(g, paint, L / 2 - 0.167, 1.934, 0, 0.328, 1.529, B, 0.146)
  box(g, paint, 0, 2.692, 0, L, 0.314, B, 0.131)
  box(g, rose, 0, 2.854, 0, L + 0.095, 0.125, B + 0.056, 0.061)
  box(g, gold, 0, 2.912, 0, L + 0.077, 0.037, B + 0.037, 0.018)
  box(g, wood, 0, 2.943, 0, L - 0.061, 0.044, B - 0.064, 0.02)
  for (let i = 0; i < 12; i++) box(g, '#995544', 0, 2.966, -1.145 + i * 0.207, L - 0.183, 0.006, 0.011)
  const sign = texture(1240, 312, (c) => {
    print(c, '武汉赏樱专线', 620, 103, 176, '#fff1db', 'SimSun')
    print(c, 'W U H A N   S A K U R A', 620, 253, 68, '#ffe4b7', 'Georgia')
  })
  const vine = vines()
  for (let k of [-1, 1]) {
    const s = group(g)
    s.rotation.y = k === 1 ? 0 : PI
    for (let t of [-3.024, 3.19]) {
      let X = t * k
      disk(s, rubber, X, 0.569, 1.269, 0.644, 0.12)
      const a = []
      for (let j = 0; j <= 20; j++) {
        const b = (PI * j) / 20
        a.push([X + 0.668 * Math.cos(b), 0.552 + 0.668 * Math.sin(b), 1.347])
      }
      pipe(s, rose, a, 0.057, 32)
      wheels(s, X, 1.344)
    }
    for (let X of [-4.214, 0.023]) doors(s, X * k)
    for (let [X, W] of [
      [-2.145, 2.88],
      [1.556, 1.774],
      [3.674, 2.208],
    ]) {
      const dx = X * k
      for (let j of [-1, 1]) box(s, paint, dx + j * (W / 2 + 0.049), 1.948, 1.236, 0.119, 1.302, 0.128, 0.042)
      for (let y of [1.364, 2.506]) box(s, gold, dx, y, 1.307, W + 0.064, 0.044, 0.048, 0.02)
      for (let a of [-1, 1]) box(s, gold, dx + (a * W) / 2, 1.934, 1.307, 0.038, 1.167, 0.05, 0.018)
      glass(s, dx, 1.936, 1.288, W, 1.135)
      box(s, warm, dx, 2.454, 1.244, W, 0.036, 0.036)
      glow(s, dx, 2.316, 1.362, W * 1.46, 1.811, '#ffa341', 0.29)
      for (let j of [-1, 1]) {
        const edge = dx + j * W * 0.5
        box(s, wood, edge - j * 0.046, 1.951, 1.174, 0.088, 1.119, 0.055, 0.024)
        rod(s, gold, [edge - j * 0.067, 1.412, 1.22], [edge - j * 0.067, 2.489, 1.22], 0.014)
      }
      box(s, ivory, dx, 2.291, 1.276, W, 0.035, 0.052)
    }
    for (let X of [-4.879, 4.873]) box(s, paint, X, 1.923, 1.159, 0.274, 1.421, 0.279, 0.088)
    for (let j of [0, 1]) box(s, gold, 0, 0.511 + j * 0.073, 1.308, L - 0.377, 0.022, 0.025)
    decal(s, sign, 1.528 * k, 0.94, 1.347, 1.919, 0.516).material.name = 'busSign'
    decal(s, vine, 0, 0.937, 1.32, L - 0.242, 0.708, 0.83)
    decal(
      s,
      texture(820, 266, (c) => {
        c.strokeStyle = '#fff3d9'
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(29, 174)
        c.quadraticCurveTo(415, 28, 784, 231)
        c.stroke()
        for (let [x, y, r] of [
          [127, 139, 51],
          [213, 93, 37],
          [498, 113, 46],
          [595, 112, 32],
          [685, 170, 65],
          [763, 181, 22],
        ])
          blossom(c, x, y, r, '#ffe1ea', x)
      }),
      -1.463 * k,
      0.906,
      1.334,
      1.64,
      0.423,
      0.92,
    )
    for (let X of [-1.474, 4.218])
      decal(
        s,
        texture(260, 260, (c) => blossom(c, 130, 130, 123, '#ffdfde')),
        X * k,
        0.962,
        1.329,
        0.449,
        0.449,
        0.93,
      )
    box(s, warm, 0.91, 2.821, 1.34, 7.644, 0.036, 0.017)
    box(s, warm, 0.91, 3.02, 1.197, 7.648, 0.045, 0.04)
    for (let x of [-2.88, -0.93, 1.02, 2.97, 4.92]) {
      ball(s, warm, x, 3.93, 1.196, 0.061)
      glow(s, x, 3.934, 1.223, 1.015, 1.015, '#ffbd78', 0.237)
    }
    for (let X of [-1.83, 0.9, 3.75]) glow(s, X, 2.823, 1.369, 2.808, 0.438, '#ffb461', 0.311)
  }
  for (let X of [-2.149, 1.535, 3.685]) {
    for (let z of [-0.771, 0.771]) {
      for (let k of [-1, 1]) chair(g, X + k * 0.591, 1.322, z, (-k * PI) / 2, true)
      table(g, X, 1.322, z)
      pool(g, X, 1.325, z, 2.551, 0.968, '#310e12', 0.837)
    }
    light(g, X, 2.456, 0, CONFIG.lights.cabin, 3.7, '#ff9a38')
    box(g, warm, X, 2.481, 0, 1.326, 0.1, 1.721, 0.047)
  }
  for (let z of [-0.98, 0.98]) box(g, lamp, 0, 2.41, z, L - 0.66, 0.047, 0.123)
  chair(g, -4.09, 1.324, -0.647, -PI / 2, true)
  light(g, -4.1, 2.262, -0.07, 2.324, 2.88)
  front(g, L, B)
  // Enclosed upper saloon and open deck
  const cabin = group(g, -3.999, 2.965, 0)
  glow(cabin, -0.08, 0.918, 1.234, 2.446, 2.11, '#ffb853', 0.45)
  box(cabin, rose, 0, 0.079, 0, 2.061, 0.202, 2.476, 0.09)
  box(cabin, wood, 0, 0.18, 0, 1.912, 0.026, 2.303)
  table(cabin, 0.275, 0.193, 0.023)
  box(cabin, paint, 0, 1.338, 0, 2.156, 0.217, 2.587, 0.102)
  box(cabin, ivory, 0, 1.414, 0, 2.143, 0.125, 2.57, 0.06)
  box(cabin, warm, 0, 1.222, 0, 1.825, 0.044, 2.19)
  for (let k of [-1, 1]) {
    glass(cabin, 0, 0.691, k * 1.192, 1.898, 1.1)
    glass(cabin, 0.0, 0.691, 0, 2.382, 1.089).translateX(k * 0.973).rotation.y = PI / 2
    for (let z of [-1.157, 1.157]) box(cabin, rose, k * 0.932, 0.671, z, 0.117, 1.16, 0.128, 0.048)
    box(cabin, gold, 0, 0.686, k * 1.205, 0.039, 1.134, 0.038)
    chair(cabin, -0.278, 0.193, k * 0.649, -PI / 2, true)
  }
  light(cabin, 0, 1.011, 0, 3.946, 3.44, '#ffc375')
  for (let k of [-1, 1]) {
    for (let y of [3.125, 3.479, 3.868])
      rod(g, gold, [-2.958, y, k * 1.196], [4.91, y, k * 1.196], y === 3.868 ? 0.044 : 0.024)
    for (let i = 0; i <= 12; i++) {
      const X = -2.883 + i * 0.65
      cyl(g, gold, X, 3.425, k * 1.196, 0.026, 0.889, 12)
      if (i % 3 === 0) {
        ball(g, gold, X, 3.897, k * 1.196, 0.062)
        cyl(g, gold, X, 3.094, k * 1.196, 0.055, 0.244)
      }
    }
  }
  for (let y of [3.125, 3.479, 3.868]) rod(g, gold, [4.913, y, -1.207], [4.913, y, 1.207], 0.035)
  for (let z of [-0.62, 0, 0.62]) cyl(g, gold, 4.913, 3.415, z, 0.027, 0.873)
  for (let X of [-1.818, 0.548, 2.936]) {
    const Z = X > 0 ? -0.204 : 0.116
    table(g, X, 2.971, Z)
    for (let k of [-1, 1]) chair(g, X + k * 0.717, 2.971, Z, (-k * PI) / 2)
    flowers(g, X + 0.145, 3.822, Z, 0.087)
    light(g, X, 3.166, 0.816, 1.976, 2.544, '#ffbc74')
  }
  for (let X of [-2.558, -0.662, 1.713, 4.415]) {
    for (let k of [-1, 1]) planter(g, X, 2.979, k * 0.899, flowers)
    for (let i = 0; i < 3; i++) {
      const len = R(0.417, 0.924),
        top = 3.947 + R(-0.077, 0.103)
      let a = X + R(-0.47, 0.266)
      pipe(
        g,
        '#836043',
        [
          [X, 3.515, 1],
          [a, top, 1.202],
          [a + 0.212, top - 0.105, 1.374],
          [a + 0.362, top - len, 1.444],
        ],
        0.012,
      )
      for (let j = 0; j < 18; j++) {
        const t = R()
        flowers(
          g,
          a + 0.185 + t * 0.191 + R(-0.121, 0.121),
          top - t * len,
          1.375 + R(-0.081, 0.093),
          R(0.051, 0.093),
        )
      }
    }
  }
  g.scale.x = 1.054
  batch(g)
  return g
}
