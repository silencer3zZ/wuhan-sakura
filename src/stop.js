import {
  T,
  C,
  CONFIG,
  PI,
  TAU,
  group,
  box,
  cyl,
  rod,
  disk,
  ring,
  ball,
  mat,
  flat,
  ivory,
  gold,
  wood,
  warm,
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
import { blossom, poster, skyline } from './art.js'
export function base(scene) {
  const g = group(scene)
  const enamel = mat('#28364b', { metalness: 0.32, roughness: 0.42 })
  box(g, enamel, 0, -0.43, 0, 17.92, 0.78, 7.53, 0.14)
  box(g, '#162233', 0, -0.81, 0, 17.56, 0.14, 7.18, 0.065)
  for (let y of [-0.17, -0.665]) box(g, gold, 0, y, 0, 17.955, 0.029, 7.56, 0.014)
  const tex = texture(512, 512, (c, w, h) => {
    c.fillStyle = C.road
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 76000; i++) {
      c.fillStyle = pick(['#0002', '#0001', '#b2c2dd15', '#fff1'])
      c.fillRect(R(0, w), R(0, h), R(1, 3), R(1, 3))
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(6, 2.5)
  box(g, mat('#fff', { map: tex, roughness: 0.91 }), 0, -0.056, 0, 17.91, 0.112, 7.51, 0.05)
  for (let z of [2.99, -0.27]) box(g, '#f2d99a', 0, 0.006, z, 17.81, 0.01, 0.059)
  box(g, '#877f83', 0, 0.078, -2.12, 17.89, 0.156, 3.22, 0.032)
  let tiles = ['#dfd0bb', '#e7d7c3', '#ebdecc', '#dcccb9']
  for (let i = 0; i < 28; i++) {
    for (let j = 0; j < 5; j++)
      box(g, pick(tiles), (i - 13.5) * 0.638, 0.165, -0.99 - j * 0.602, 0.628, 0.076, 0.593, 0.011)
    box(g, '#f5e7d4', (i - 13.5) * 0.638, 0.117, -0.543, 0.631, 0.234, 0.264, 0.017)
  }
  decal(
    g,
    texture(2048, 144, (c) => {
      blossom(c, 94, 72, 57, '#e8c889')
      print(c, 'W U H A N   ·   C H E R R Y   B L O S S O M', 1100, 76, 86, '#e8c889', 'Georgia', 1740)
    }),
    0,
    -0.418,
    3.774,
    5.32,
    0.374,
  )
  for (let x of [-8.55, 8.55]) disk(g, gold, x, -0.417, 3.77, 0.049, 0.02)
  pool(g, 0.2, -1.34, 1.78, 22.95, 12.6, '#0a1326', 0.88)
  batch(g)
}
export function stop(scene, flowers) {
  let g = group(scene, -5.87, 0, -1.57)
  pool(g, 0, 0.208, 0, 6.2, 3.6)
  const trim = mat('#e9a1ac', { metalness: 0.21 })
  for (let x of [-2.04, 2.04])
    for (let z of [-0.79, 0.79]) {
      cyl(g, ivory, x, 1.56, z, 0.058, 2.74)
      cyl(g, gold, x, 0.32, z, 0.107, 0.235)
      cyl(g, ivory, x, 0.241, z, 0.139, 0.071)
      for (let y of [0.48, 2.68]) cyl(g, gold, x, y, z, 0.073, 0.056)
      rod(g, ivory, [x, 2.51, z], [x - Math.sign(x) * 0.415, 2.888, z], 0.038)
    }
  box(
    g,
    mat('#8497a6', { transparent: true, opacity: 0.35, roughness: 0.24 }),
    0,
    1.57,
    -0.81,
    4.02,
    2.39,
    0.036,
  )
  for (let y of [0.435, 2.75]) box(g, gold, 0, y, -0.79, 4.04, 0.053, 0.069)
  decal(g, skyline(), 0.675, 1.31, -0.775, 2.48, 0.62, 0.89)
  box(g, ivory, 0, 2.94, 0, 4.68, 0.192, 2.18, 0.074)
  box(g, trim, 0, 2.968, 0, 4.695, 0.036, 2.193, 0.017)
  box(g, gold, 0, 2.858, 0, 4.61, 0.053, 2.13, 0.022)
  box(g, warm, 0, 2.816, 0, 4.42, 0.046, 1.986, 0.022)
  for (let x of [-1.43, 0, 1.43]) {
    light(g, x, 2.69, 0.01, CONFIG.lights.shelter, 3.98, '#ffae58')
    glow(g, x, 2.78, 1, 2.65, 0.8, '#ffba69', 0.48)
  }
  const frame = group(g, -1.25, 1.61, -0.696)
  box(frame, gold, 0, 0, 0, 1.327, 2.019, 0.1, 0.041)
  box(frame, ivory, 0, 0, 0.047, 1.256, 1.927, 0.053, 0.02)
  const artwork = decal(frame, poster(), 0, 0, 0.077, 1.16, 1.81, 0.987)
  const bench = group(g, 0.654, 0, 0.07)
  for (let x of [-0.972, 0.972]) {
    for (let z of [-0.242, 0.242]) rod(bench, '#4f4250', [x, 0.214, z], [x, 0.685, z * 0.74], 0.05)
    box(bench, gold, x, 0.633, 0, 0.088, 0.078, 0.626)
    rod(bench, '#534153', [x, 0.584, -0.233], [x, 1.298, -0.328], 0.033)
  }
  for (let j = 0; j < 5; j++) box(bench, wood, 0, 0.708, -0.267 + j * 0.133, 2.547, 0.071, 0.121, 0.014)
  for (let j = 0; j < 3; j++)
    box(bench, wood, 0, 0.88 + j * 0.163, -0.257 - j * 0.023, 2.547, 0.136, 0.064, 0.011).rotation.x = -0.137
  pool(bench, 0, 0.21, 0, 3.48, 1.47)
  for (let x of [-0.972, 0.972])
    for (let j = 0; j < 3; j++) disk(bench, gold, x, 0.88 + j * 0.163, -0.222 - j * 0.023, 0.017, 0.012, 12)
  for (let i = 0; i < 3; i++) {
    const book = group(bench, -0.712, 0.764 + i * 0.042, 0.062)
    book.rotation.y = R(-0.29, 0.24)
    box(book, ivory, 0, 0, 0, 0.453, 0.041, 0.524, 0.009)
    decal(
      book,
      texture(400, 470, (c) => {
        c.fillStyle = pick(['#eebba9', '#df9db2', '#bcdace'])
        c.fillRect(0, 0, 400, 470)
        blossom(c, 304, 306, 164, '#ffeded')
        print(c, '武汉春日', 200, 77, 82, '#532e50')
        print(c, '东湖赏樱指南', 183, 177, 44, '#73425d')
      }),
      0,
      0.022,
      0,
      0.45,
      0.52,
    ).rotation.x = -PI / 2
  }
  const bouquet = group(bench, 0.547, 0.877, 0.092)
  bouquet.rotation.z = -1.24
  bouquet.rotation.x = 0.15
  cyl(bouquet, '#ebc995', 0, 0, 0, 0.192, 0.519, 9, 0.18)
  cyl(bouquet, trim, 0, -0.117, 0, 0.089, 0.054)
  for (let i = 0; i < 14; i++) {
    let x = R(-0.2, 0.2),
      y = R(0.29, 0.57),
      z = R(-0.16, 0.16)
    rod(bouquet, '#755039', [0, 0, 0], [x, y, z], 0.008)
    flowers(bouquet, x, y, z, 0.085)
  }
  bench.removeFromParent()
  batch(bench)
  batch(g)
  g.add(bench)
  const s = group(scene, -2.916, 0, -0.62)
  pool(s, 0, 0.21, 0, 1.05, 0.713)
  cyl(s, ivory, 0, 1.65, 0, 0.066, 2.89)
  cyl(s, gold, 0, 0.272, 0, 0.224, 0.126)
  cyl(s, ivory, 0, 0.413, 0, 0.138, 0.203, 24, 1.39)
  for (let y of [0.525, 1.99, 2.54]) cyl(s, gold, 0, y, 0, 0.086, 0.059)
  disk(s, gold, 0, 3.077, 0, 0.462, 0.128)
  disk(s, ivory, 0, 3.077, 0.068, 0.428, 0.033)
  ring(s, trim, 0, 3.077, 0.09, 0.386, 0.009)
  decal(
    s,
    texture(384, 384, (c) => blossom(c, 192, 192, 183, '#ec86a2')),
    0,
    3.077,
    0.094,
    0.719,
    0.719,
  )
  box(s, gold, 0, 2.269, 0, 1.17, 0.522, 0.114, 0.051)
  box(s, ivory, 0, 2.269, 0.038, 1.122, 0.472, 0.081, 0.033)
  decal(
    s,
    texture(640, 270, (c) => {
      print(c, '樱花站', 320, 99, 123, '#53293b', 'SimSun')
      print(c, 'SAKURA STATION', 320, 219, 52, '#9a5c6b', 'Georgia')
    }),
    0,
    2.27,
    0.081,
    1.083,
    0.452,
  )
  for (let i = 0; i < 8; i++) {
    if (i === 4)
      decal(
        s,
        texture(128, 128, (c) => blossom(c, 64, 64, 61, '#e46482')),
        0,
        0.71 + i * 0.159,
        0.073,
        0.15,
        0.15,
      )
    else disk(s, trim, 0, 0.71 + i * 0.159, 0.068, 0.032, 0.016)
  }
  light(s, -0.28, 2.793, 0.689, 0.85, 2.55, '#ffe1bd')
  batch(s)
  return { artwork, frame, bench, sign: s }
}
