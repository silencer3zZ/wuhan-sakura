import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CONFIG } from './config.js'
export { T, CONFIG }
export const C = CONFIG.colors,
  V = (...p) => new T.Vector3(...p),
  PI = Math.PI,
  TAU = PI * 2
let seed = 33765
export function random(a = 0, b = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export const pick = (a) => a[Math.floor(random(0, a.length))]
export const mat = (color, params = {}) => new T.MeshStandardMaterial({ color, roughness: 0.64, ...params }),
  flat = (color, params = {}) => new T.MeshBasicMaterial({ color, ...params })
export const gold = mat(C.gold, { metalness: 0.55, roughness: 0.26, emissive: 0x512d12 }),
  ivory = mat(C.cream),
  wood = mat('#c48657'),
  dark = mat('#262538'),
  warm = flat('#ffedbd')
const cache = new Map()
export function memo(k, f) {
  if (!cache.has(k)) cache.set(k, f())
  return cache.get(k)
}
function material(m) {
  return m.isMaterial ? m : memo(m, () => mat(m))
}
export function put(g, o, x, y, z) {
  o.position.set(x, y, z)
  g.add(o)
  return o
}
export function group(g, x = 0, y = 0, z = 0) {
  return put(g, new T.Group(), x, y, z)
}
export function mesh(g, geo, m, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, material(m))
  obj.receiveShadow = obj.castShadow = !obj.material.transparent && !obj.material.isMeshBasicMaterial
  return put(g, obj, x, y, z)
}
export function box(g, m, x, y, z, w, h, d, r = 0) {
  let geo = r
    ? memo(['r', w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r))
    : memo('box', () => new T.BoxGeometry())
  const o = mesh(g, geo, m, x, y, z)
  if (!r) o.scale.set(w, h, d)
  return o
}
export function cyl(g, m, x, y, z, r, h, n = 24, ratio = 1) {
  let o = mesh(
    g,
    memo('c' + n + '-' + ratio, () => new T.CylinderGeometry(1, ratio, 1, n)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(r, h, r)
  return o
}
export function disk(g, m, x, y, z, r, d, n = 40) {
  let o = cyl(g, m, x, y, z, r, d, n)
  o.rotation.x = PI / 2
  return o
}
export function ball(g, m, x, y, z, w, h = w, d = w) {
  let o = mesh(
    g,
    memo('ball', () => new T.SphereGeometry(1, 12, 9)),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function rod(g, m, a, b, r, n = 10) {
  const v = V(...b).sub(V(...a)),
    o = cyl(
      g,
      m,
      ...V(...a)
        .lerp(V(...b), 0.5)
        .toArray(),
      r,
      v.length(),
      n,
    )
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  return o
}
export function pipe(g, m, pts, r, segments = 16) {
  return mesh(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), segments, r, 8, false),
    m,
  )
}
export function ring(g, m, x, y, z, r, b) {
  return mesh(
    g,
    memo('ring' + [r, b], () => new T.TorusGeometry(r, b, 8, 48)),
    m,
    x,
    y,
    z,
  )
}
export function texture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
export function print(c, s, x, y, size, color, font = '"STSong",SimSun,serif', max = 1e6) {
  c.font = size + 'px ' + font
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(s, x, y, max)
}
export function plane(g, m, x, y, z, w, h) {
  const o = mesh(
    g,
    memo('plane', () => new T.PlaneGeometry()),
    m,
    x,
    y,
    z,
  )
  o.scale.set(w, h, 1)
  return o
}
export function decal(g, tex, x, y, z, w, h, opacity = 1) {
  return plane(g, flat('#ffffff', { map: tex, transparent: true, opacity, depthWrite: false }), x, y, z, w, h)
}
export function light(g, x, y, z, p, d, color = C.light) {
  return put(g, new T.PointLight(color, p, d, 1.65), x, y, z)
}
export function haze(strong = false) {
  return memo('glow' + strong, () =>
    texture(128, 128, (c) => {
      const a = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      ;[1, strong ? 0.84 : 0.46, strong ? 0.45 : 0.14, strong ? 0.12 : 0.036, 0].forEach((v, i) =>
        a.addColorStop([0, 0.18, 0.42, 0.72, 1][i], 'rgba(255,255,255,' + v + ')'),
      )
      c.fillStyle = a
      c.fillRect(0, 0, 128, 128)
    }),
  )
}
export function glow(g, x, y, z, w, h, color = '#ffad54', opacity = 0.5) {
  const o = put(
    g,
    new T.Sprite(
      new T.SpriteMaterial({
        color,
        map: haze(),
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity,
      }),
    ),
    x,
    y,
    z,
  )
  o.scale.set(w, h, 1)
  return o
}
export function pool(g, x, y, z, w, h, color = '#100e20', opacity = 0.77, shine = false) {
  const o = plane(
    g,
    flat(color, {
      map: haze(!shine),
      transparent: true,
      opacity,
      blending: shine ? T.AdditiveBlending : T.NormalBlending,
      depthWrite: false,
    }),
    x,
    y,
    z,
    w,
    h,
  )
  o.rotation.x = -PI / 2
  o.renderOrder = shine ? 2 : 1
  return o
}
export function instance(g, geo, m, list) {
  const o = new T.InstancedMesh(geo, m, list.length)
  list.forEach((a, i) => {
    o.setMatrixAt(i, a.matrix)
    if (a.color) o.setColorAt(i, a.color)
  })
  g.add(o)
  return o
}
// Bake repeated model parts into local instance batches while preserving movable roots.
export function batch(g) {
  g.updateWorldMatrix(true, true)
  const inverse = g.matrixWorld.clone().invert(),
    sets = new Map()
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return
    const key = [o.geometry.id, o.material.id, o.castShadow].join('/')
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(o)
  })
  for (const list of sets.values()) {
    if (list.length < 3) continue
    const a = list[0],
      o = instance(
        g,
        a.geometry,
        a.material,
        list.map((b) => ({ matrix: new T.Matrix4().multiplyMatrices(inverse, b.matrixWorld) })),
      )
    o.castShadow = a.castShadow
    o.receiveShadow = a.receiveShadow
    list.forEach((s) => s.removeFromParent())
  }
}
export function merge(g, geometries, m) {
  const geo = mergeGeometries(geometries)
  geometries.forEach((a) => a.dispose())
  return mesh(g, geo, m)
}
