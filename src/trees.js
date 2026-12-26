import {
  T,
  C,
  CONFIG,
  V,
  PI,
  TAU,
  group,
  mesh,
  cyl,
  mat,
  flat,
  random as R,
  pick,
  pool,
  glow,
  light,
  instance,
  merge,
  memo,
} from './kit.js'
const { clusters, flowers, radius } = CONFIG.canopy

function createShape(data, idx, tint) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
// Cupped individual petals with a cleft in the outer edge.
export function petalGeometry(lod = 0, single = false) {
  const p = [],
    ix = [],
    color = []
  function vertex(x, y, z, r, g, b) {
    color.push(r, g, b)
    return p.push(x, y, z) / 3 - 1
  }
  for (let j = 0; j < (single ? 1 : 5); j++) {
    const a = (TAU * j) / 5,
      co = Math.cos(a),
      si = Math.sin(a)
    const at = (x, y, z, r = 1, g = 1, b = 1) => vertex(x * co - y * si, x * si + y * co, z, r, g, b)
    let origin = at(0, 0, 0, 1, single ? 0.95 : 0.46, single ? 0.93 : 0.502)
    const edge = lod
      ? [
          [0, 0.04],
          [-0.334, 0.54],
          [-0.286, 0.899],
          [-0.098, 1],
          [0, 0.863],
          [0.12, 1],
          [0.35, 0.836],
          [0.34, 0.51],
        ]
      : [
          [0, 0.03],
          [-0.26, 0.316],
          [-0.383, 0.64],
          [-0.345, 0.862],
          [-0.219, 0.978],
          [-0.104, 1],
          [0, 0.867],
          [0.127, 1],
          [0.297, 0.941],
          [0.38, 0.749],
          [0.325, 0.45],
        ]
    const curve = 0.17 + 0.075 * Math.cos(a * 3 + 2)
    for (let i = 1; i < edge.length; i++) {
      const [x, y] = edge[i],
        q = at(x, y, curve * y * y + 0.54 * x * x + 0.049 * Math.sin(5 * x + j))
      if (i > 1) ix.push(origin, q, q - 1)
    }
  }
  if (!single) {
    const o = vertex(0, 0, 0.063, 1, 0.57, 0.12)
    for (let i = 0; i <= 10; i++) {
      let a = (TAU * i) / 10,
        r = i % 2 ? 0.109 : 0.188,
        j = vertex(Math.sin(a) * r, Math.cos(a) * r, 0.075, 1, 0.683, 0.181)
      if (i) ix.push(o, j, j - 1)
    }
    if (!lod)
      for (let i = 0; i < 9; i++) {
        const a = (TAU * i) / 9,
          r = i % 2 ? 0.192 : 0.244,
          x = r * Math.cos(a),
          y = r * Math.sin(a)
        const n = vertex(x, y, 0.224, 1, 0.5, 0.062)
        vertex(x + 0.038, y - 0.038, 0.207, 1, 0.77, 0.206)
        vertex(x - 0.041, y - 0.017, 0.242, 1, 0.93, 0.462)
        vertex(x, y + 0.038, 0.219, 1, 0.85, 0.345)
        ix.push(o, n + 1, n + 2, n + 1, n + 3, n + 2)
      }
  }
  return createShape(p, ix, color)
}
const geo = [petalGeometry(), petalGeometry(1)]
const small = mat('#ffffff', { side: T.DoubleSide, vertexColors: true, emissive: '#692636' })
export function floret(g, x, y, z, r) {
  const f = mesh(g, geo[0], small, x, y, z)
  f.scale.setScalar(r)
  f.rotation.set(R(-1.36, 0.54), R(-1.24, 1.24), R(-PI, PI))
  f.castShadow = false
}
function woodGeo(points, r1, r2) {
  const line = new T.CatmullRomCurve3(points),
    n = r1 > 0.21 ? 22 : r1 > 0.09 ? 12 : 6,
    s = r1 > 0.16 ? 16 : 6
  const frames = line.computeFrenetFrames(n, false),
    p = [],
    ix = [],
    colors = [],
    offset = R(0, 5)
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      pt = line.getPointAt(t),
      radius = r2 + (r1 - r2) * (1 - t) ** 1.3
    for (let j = 0; j < s; j++) {
      const a = (j * TAU) / s
      const k = 0.96 + 0.105 * Math.sin(a * 5 + t * 4 + offset) + R(-0.045, 0.045)
      const b = pt
        .clone()
        .addScaledVector(frames.normals[i], Math.cos(a) * radius * k)
        .addScaledVector(frames.binormals[i], Math.sin(a) * radius * k)
      p.push(b.x, b.y, b.z)
      const v = k * k * R(0.74, 1.21)
      colors.push(v, v, v)
      let q = i * s + j,
        h = i * s + ((j + 1) % s)
      if (i < n) ix.push(q, h, q + s, h, h + s, q + s)
    }
  }
  return createShape(p, ix, colors)
}
const bark = mat(C.bark, { vertexColors: true, roughness: 0.946, side: T.DoubleSide })
bark.onBeforeCompile = (s) => {
  s.vertexShader =
    'varying vec3 woodP;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwoodP=position;')
  s.fragmentShader =
    'varying vec3 woodP;\n' +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
 float u=woodP.x*55.+woodP.z*30.+sin(woodP.y*7.+woodP.x*10.+woodP.z*8.)*1.7;
 diffuseColor.rgb*=.97+sin(u)*.16+sin(u*2.7+woodP.y*3.)*.09;`,
    )
}
function tree(scene, x, z, id) {
  const g = group(scene, x, 0.204, z),
    branches = [],
    dots = [],
    sprigs = [],
    tipGroups = []
  const sign = id ? 1 : -1
  function limb(pts, a, b) {
    branches.push(woodGeo(pts, a, b))
  }
  for (let j = 0; j < 9; j++) {
    const a = (TAU * j) / 9
    limb(
      [
        V(0, 0.56, 0),
        V(Math.sin(a) * 0.39, 0.11, Math.cos(a) * 0.34),
        V(Math.sin(a) * R(0.69, 1.23), -0.022, Math.cos(a) * 0.729),
      ],
      0.192,
      0.018,
    )
  }
  const trunk = [
    V(0, -0.08, 0),
    V(-sign * 0.136, 0.542, 0),
    V(-sign * 0.181, 1.63, -0.136),
    V(sign * 0.171, 2.636, 0.02),
    V(sign * 0.23, 3.343, -0.057),
    V(-sign * 0.38, 4.579, 0.156),
    V(-sign * 0.324, 5.789, 0.028),
    V(0.289, 7.28, 0),
  ]
  limb(trunk, 0.519, 0.092)
  const N = 19
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + id * 1.57 + 0.54,
      outer = i < 11
    const reach = outer ? R(0.803, 1.05) : R(0.256, 0.716)
    const X = Math.cos(a) * reach * (id ? 5.093 : Math.cos(a) < 0 ? 4.171 : 5.22),
      Z = Math.sin(a) * reach * 3.229 + 0.393
    const low = outer && i % 3 === 0
    const H =
      (!id ? 0.557 : 0) +
      (outer ? (low ? R(5.294, 6.127) : R(6.468, 7.921)) : R(7.49, 8.991)) +
      (id ? 0.59 : 0)
    const root = trunk[outer ? 3 + (i % 3) : 5 + (i % 2)]
    const end = V(X, H, Z)
    const t1 = root
      .clone()
      .lerp(end, 0.342)
      .add(V(R(-0.532, 0.552), R(0.322, 1.049), R(-0.473, 0.494)))
    const t2 = root
      .clone()
      .lerp(end, 0.689)
      .add(V(R(-0.401, 0.419), R(-0.565, 0.436), R(-0.348, 0.496)))
    limb([root, t1, t2, end], outer ? 0.218 : 0.147, 0.026)
    for (let j = 0; j < 7; j++) {
      const rot = (TAU * j) / 7 + a,
        spread = R(0.62, 1.746)
      const dest = end
        .clone()
        .add(V(Math.sin(rot) * spread, R(-0.766, 0.989), Math.cos(rot) * spread * 0.913))
      if (dest.z > 1.28) dest.y = Math.max(dest.y, (id ? 5.736 : 4.428) + R(0, 0.391))
      const base = j < 3 ? t2 : end
      const mid = base
        .clone()
        .lerp(dest, 0.537)
        .add(V(R(-0.244, 0.283), R(0.121, 0.573), R(-0.29, 0.31)))
      limb([base, mid, dest], 0.052, 0.009)
      tipGroups.push([mid, dest])
    }
  }
  for (let i = 0; i < clusters; i++) {
    const [mid, dest] = tipGroups[i % tipGroups.length]
    const b = mid.clone().lerp(dest, R(0.29, 1.17)),
      a = R(0, TAU),
      l = R(0.158, 0.918)
    const tip = b.clone().add(V(Math.cos(a) * l, R(-0.629, 0.698), Math.sin(a) * l))
    if (tip.z > 1.96) tip.y = Math.max(tip.y, (id ? 5.29 : 4.036) + R(0, 0.36))
    const m = b
      .clone()
      .lerp(tip, 0.58)
      .add(V(0, R(0.018, 0.254), 0))
    limb([b, m, tip], 0.017, 0.003)
    const size = R(0.721, 1.209),
      tint = R()
    dots.push({ tip, m, size, tint })
    if (i % 3 === 0) sprigs.push(tip)
  }
  g.userData.addVolume = () => {
    const groups = []
    for (let [X, Y, Z] of id
      ? [
          [4.03, 5.28, 1.263],
          [2.14, 5.84, 2.78],
          [-3.69, 8.21, 0.64],
          [-4.71, 7.62, 2.36],
          [-0.66, 7.746, 3.058],
        ]
      : [
          [3.156, 8.845, 1.89],
          [-1.28, 6.368, 2.87],
          [0.039, 6.838, 3.016],
          [3.716, 7.167, 2.416],
          [-2.876, 7.443, 0.333],
        ]) {
      const tip = V(X, Y, Z),
        start = trunk[4],
        mid = start
          .clone()
          .lerp(tip, 0.531)
          .add(V(0.039, 0.507, 0.248))
      limb([start, mid, tip], 0.142, 0.018)
      for (let i = 0; i < 9; i++) {
        const p = tip.clone().add(V(R(-1.4, 1.4), R(-0.85, 0.9), R(-1.1, 1.1)))
        const b = mid.clone().lerp(tip, R(0.5, 1)),
          m = b
            .clone()
            .lerp(p, 0.54)
            .add(V(0.053, 0.269, -0.081))
        limb([b, m, p], 0.041, 0.008)
        groups.push([m, p])
      }
    }
    for (let i = 0; i < CONFIG.canopy.extra; i++) {
      const [b, p] = groups[i % groups.length],
        m = b.clone().lerp(p, R(0.39, 1))
      const tip = m.clone().add(V(R(-0.785, 0.755), R(-0.633, 0.624), R(-0.596, 0.59)))
      limb(
        [
          m,
          m
            .clone()
            .lerp(tip, 0.52)
            .add(V(0, 0.137, 0)),
          tip,
        ],
        0.016,
        0.003,
      )
      dots.push({ tip, m, size: R(0.81, 1.24), tint: R() })
    }
    merge(crown, branches, bark)
    delete g.userData.addVolume
  }
  const crown = group(g)
  g.name = 'landscape'
  pool(g, 0, 0.012, 0, 3.57, 2.47, '#1a1017', 0.89)
  for (let k of [-1, 1]) {
    const a = k * 0.914
    cyl(g, '#565054', a, 0.044, 0.599, 0.139, 0.094)
    cyl(g, flat('#fff8cc'), a, 0.097, 0.599, 0.107, 0.018).material.name = 'gardenLamp'
    light(g, a, 0.497, 0.676, CONFIG.lights.root, 6.86, k === 1 ? '#ffb991' : '#ffd3db')
    glow(g, a, 0.167, 0.599, 1.739, 1.339, '#ffad6a', 0.647)
    pool(g, a, 0.015, 0.599, 2.183, 1.862, '#ffae67', 0.6, true)
  }
  return { g, crown, dots, sprigs, x, z, id }
}
// Coarse volumetric light extinction from the blossom distribution, baked once.
export function trees(scene) {
  const pair = [tree(scene, -5.186, -2.91, 0), tree(scene, 3.682, -2.426, 1)]
  pair.forEach((t) => t.g.userData.addVolume())
  const W = 64,
    H = 32,
    D = 32,
    grid = new Float32Array(W * H * D)
  const index = (x, y, z) => x + W * (y + H * z)
  const world = (tree, p) => V((p.x + tree.x + 16) * 2, (p.y + 2) * 2, (p.z + 9) * 2)
  for (const t of pair)
    for (const d of t.dots) {
      const p = world(t, d.tip).round()
      for (let x = -3; x <= 3; x++)
        for (let y = -3; y <= 3; y++)
          for (let z = -3; z <= 3; z++) {
            grid[index(p.x + x, p.y + y, p.z + z)] += Math.exp(-(x * x + y * y + z * z) * 0.433) * 0.035
          }
    }
  function depth(p, x, y, z) {
    let a = 0
    for (let i = 1; i <= 6; i++)
      a +=
        (grid[index(Math.round(p.x + i * x), Math.round(p.y + i * y), Math.round(p.z + i * z))] || 0) /
        (1 + 0.16 * i)
    return Math.exp(-a)
  }
  const m = flat('#fff', { vertexColors: true, side: T.DoubleSide })
  // Blend the three directions of light in the vertex shader, keeping the flower transforms unchanged.
  const weights = { value: V(0, 0, 1) }
  m.onBeforeCompile = (shader) => {
    shader.uniforms.weights = weights
    shader.vertexShader =
      'attribute vec3 morningLight,eveningLight; uniform vec3 weights;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
    #include <color_vertex>
    vColor.rgb = color.rgb * (morningLight * weights.x + eveningLight * weights.y + instanceColor * weights.z);
    `,
      )
  }
  const temp = new T.Object3D(),
    cool = new T.Color('#b9cafa'),
    honey = new T.Color('#ffe7d6'),
    rose = new T.Color('#ffb3cb')
  for (const t of pair) {
    let sets = [[], []],
      buds = [],
      greens = []
    const palettes = t.id
      ? ['#fff3f7', '#ffd9e0', '#ffbfcc', '#f18ba8', '#e4829c']
      : ['#ffffff', '#ffffff', '#fffaff', '#ffe8f6', '#ffbfd7']
    for (const { tip, m, size, tint } of t.dots) {
      let p = world(t, tip),
        top = depth(p, -0.46, 0.82, 0.53),
        bottom = depth(p, 0.12, -0.87, 0.32),
        face = depth(p, -0.15, 0, 0.93)
      const amount = R(0.84, 1.14)
      const sunlit = depth(p, 0.89, 0.38, -0.45)
      const morning = new T.Color('#d4bdd7')
        .multiplyScalar(0.49)
        .add(new T.Color('#fffaf0').multiplyScalar(top * 0.76))
        .add(new T.Color('#ffdce0').multiplyScalar(face * 0.2))
      const evening = new T.Color('#be788e')
        .multiplyScalar(0.63)
        .add(new T.Color('#ffbe72').multiplyScalar(sunlit * 1.24))
        .add(new T.Color('#ffdcc9').multiplyScalar(face * 0.34 + top * 0.15))

      const lightColor = new T.Color('#755273').multiplyScalar(0.67)
      lightColor
        .add(cool.clone().multiplyScalar(top * 0.76))
        .add(honey.clone().multiplyScalar(bottom * 0.71))
        .add(rose.clone().multiplyScalar(face * 0.22))
      for (let j = 0; j < flowers; j++) {
        const pt = m
          .clone()
          .lerp(tip, R(0.12, 1.19))
          .add(V(R(-0.23, 0.23), R(-0.183, 0.205), R(-0.214, 0.214)).multiplyScalar(size))
        let a = R(0, TAU),
          s = R(-0.83, 0.91)
        temp.position.copy(pt)
        temp.rotation.set(s, R(-1.42, 1.42), a)
        let r = radius * size * R(0.679, 1.267)
        temp.scale.setScalar(r)
        temp.updateMatrix()
        const color = new T.Color(palettes[Math.min(4, Math.floor((tint * 0.58 + R() * 0.42) ** 1.44 * 5))])
        color.multiplyScalar(amount * R(0.71, 1.16))
        sets[pt.z > 0.67 || j % 4 === 0 ? 0 : 1].push({
          matrix: temp.matrix.clone(),
          color: color.clone().multiply(lightColor),
          day: color.clone().multiply(morning),
          dusk: color.multiply(evening),
        })
      }
    }
    for (let p of t.sprigs) {
      temp.position.copy(p)
      temp.rotation.set(R(-1, 1), R(0, 3), R(-2, 2))
      temp.scale.set(0.024, 0.049, 0.024)
      temp.updateMatrix()
      buds.push({ matrix: temp.matrix.clone() })
      temp.position.x += 0.061
      temp.scale.set(0.021, 0.078, 0.025)
      temp.updateMatrix()
      greens.push({ matrix: temp.matrix.clone() })
    }
    for (let i = 0; i < 2; i++) {
      const shape = geo[CONFIG.mobile ? 1 : i].clone()
      for (const [name, slot] of [
        ['morningLight', 'day'],
        ['eveningLight', 'dusk'],
      ]) {
        const values = new Float32Array(sets[i].length * 3)
        sets[i].forEach((item, k) => item[slot].toArray(values, 3 * k))
        shape.setAttribute(name, new T.InstancedBufferAttribute(values, 3))
      }
      const flowers = instance(t.crown, shape, m, sets[i])
      flowers.castShadow = true
    }
    const sph = new T.SphereGeometry(1, 6, 4)
    instance(t.crown, sph, mat(C.bud), buds)
    instance(t.crown, sph, mat(C.leaf), greens)
  }
  return {
    weights: weights.value,
    pair: pair.map((t) => ({
      root: t.crown,
      center: V(t.x, 0.204, t.z),
      tips: t.dots.map((d) => d.tip.add(V(t.x, 0.204, t.z))),
    })),
  }
}
