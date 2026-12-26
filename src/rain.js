import { T, CONFIG, C, TAU, PI, random as R, pick, flat, instance } from './kit.js'
import { petalGeometry } from './trees.js'
const palette = [C.snow, C.snow, C.pale, C.soft, C.bud]
const temp = new T.Object3D()
function surface(x, z, y) {
  if (x > -2.206 && x < 8.44 && z > -0.14 && z < 2.49) {
    if (x < 0.025 && y >= 4.44) return 4.448
    if (y >= 2.97) return 2.97
  }
  if (x > -8.2 && x < -3.53 && z > -2.659 && z < -0.48 && y >= 3.036) return 3.036
  if (x > -6.48 && x < -3.95 && z > -1.82 && z < -1.17 && y >= 0.744) return 0.744
  if (Math.abs(x) < 8.94 && Math.abs(z) < 3.746) return z < -0.68 ? 0.204 : z < -0.42 ? 0.234 : 0.008
  return -1.37
}
export function petals(scene, pair, depth) {
  const geom = petalGeometry(0, true),
    list = []
  function place(x, y, z, s) {
    temp.position.set(x, y + R(0.003, 0.015), z)
    temp.rotation.set(-PI * 0.5 + R(-0.12, 0.12), 0, R(0, TAU))
    temp.scale.setScalar(s)
    temp.updateMatrix()
    list.push({
      matrix: temp.matrix.clone(),
      color: new T.Color(pick(palette)).multiplyScalar(R(0.61, 1.07)),
    })
  }
  for (let i = 0; i < CONFIG.rain.ground; i++) {
    const x = R(-8.856, 8.86),
      z = i % 3 === 0 ? pick([2.925, -0.332, -0.49]) + R(-0.21, 0.21) : R(-3.648, 3.668)
    place(x, surface(x, z, 20), z, R(0.036, 0.11))
  }
  for (let [x, z] of [
    [-5.18, -2.91],
    [-2.91, -0.639],
    [3.682, -2.426],
    [-7.91, -0.779],
  ]) {
    for (let i = 0; i < 90; i++) {
      const u = x + R(-0.64, 0.64),
        v = z + R(-0.38, 0.38)
      place(u, surface(u, v, 0.45), v, R(0.039, 0.079))
    }
  }
  for (let i = 0; i < 35; i++) place(R(-6.46, -4.02), 0.748, R(-1.683, -1.179), R(0.039, 0.083))
  for (let x of [-1.818, 0.548, 2.936])
    for (let i = 0; i < 7; i++)
      place(3.12 + x * 1.054 + R(-0.194, 0.194), 3.686, 1.17 + (x > 0 ? -0.204 : 0.116) + R(-0.2, 0.2), 0.065)
  for (let x of [-1.818, 0.548, 2.936])
    for (let k of [-1, 1])
      for (let j = 0; j < 4; j++) {
        place(
          3.12 + (x + k * 0.717) * 1.054 + R(-0.15, 0.15),
          3.401,
          1.17 + (x > 0 ? -0.204 : 0.116) + R(-0.15, 0.15),
          0.067,
        )
      }
  instance(scene, geom, flat('#ffffff', { vertexColors: true, side: T.DoubleSide }), list)
  const { count, pool, heavy, burst, duration } = CONFIG.rain
  const anim = geom.clone(),
    alpha = new T.InstancedBufferAttribute(new Float32Array(pool), 1)
  anim.setAttribute('opacityFactor', alpha)
  const m = flat('#fff', { vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false })
  m.name = 'petals'
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float opacityFactor; varying float opa;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nopa=opacityFactor;')
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nopa*=smoothstep(1.95,4.6,-mvPosition.z);',
    )
    s.uniforms.cover = { value: depth.texture }
    s.uniforms.screenSize = { value: depth.size }
    s.fragmentShader =
      'varying float opa; uniform sampler2D cover; uniform vec2 screenSize;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nif(gl_FragCoord.z>texture2D(cover,gl_FragCoord.xy/screenSize).x+.000001)discard; diffuseColor.a*=opa;',
      )
  }
  const snow = new T.InstancedMesh(anim, m, pool)
  snow.layers.set(7)
  snow.frustumCulled = false
  snow.count = count
  scene.add(snow)
  snow.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const particles = Array.from({ length: pool }, (_, i) => {
    snow.setColorAt(i, new T.Color(pick(palette)))
    return {
      a: R(0, 6),
      vx: 0,
      r: R(0.058, 0.148),
      spin: R(0.86, 3.6),
      fall: R(0.57, 1.046),
      opacity: R(0.57, 1),
      x: R(-12, 9.76),
      y: R(0.1, 10.3),
      z: R(-4, 4.45),
      time: 0,
    }
  })
  let density = count,
    visible = count
  const ages = [duration, duration],
    reduced = matchMedia('(prefers-reduced-motion:reduce)')
  function shake(id) {
    ages[id] = 0
    const t = pair[id]
    for (let i = 0; i < burst; i++) {
      const p = particles[heavy + id * burst + i],
        origin = pick(t.tips)
      p.time = 0
      p.x = origin.x
      p.y = origin.y - 0.17
      p.z = origin.z + 0.28
      p.vx = R(-0.85, 1.65)
      p.delay = R(0, 0.65)
      p.fall = R(1.4, 2.62)
      p.r = R(0.086, 0.18)
    }
  }
  function update(time, dt) {
    let changed = false
    for (const [id, t] of pair.entries()) {
      if (ages[id] >= duration) continue
      const age = (ages[id] = Math.min(duration, ages[id] + dt))
      const damp = Math.exp(-1.9 * age) * (reduced.matches ? 0 : 1) * Math.max(0, 1 - age / 2.65)
      if (age < 2.8) {
        t.root.rotation.z = 0.038 * damp * Math.sin(12.2 * age)
        t.root.rotation.x = 0.021 * damp * Math.sin(9.9 * age)
        changed = true
      }
    }
    visible += Math.sign(density - visible) * Math.min(Math.abs(density - visible), dt * 1700)
    const base = Math.round(visible)
    let drawn = 0
    snow.count = ages[1] < duration ? heavy + burst * 2 : ages[0] < duration ? heavy + burst : base
    snow.visible = snow.count > 0
    if (!snow.visible) return changed
    const gust = Math.pow(Math.max(0, Math.sin(time * 0.594)), 8) * 1.55
    for (let i = 0; i < snow.count; i++) {
      let p = particles[i],
        b = p.spin * time + p.a
      const extra = i >= heavy,
        id = i >= heavy + burst ? 1 : 0,
        age = ages[id]
      if (i >= base && (!extra || age >= duration || age < p.delay)) {
        continue
      }
      if (extra) {
        const wind = Math.exp(-age * 0.91)
        p.vx += ((id ? -1.95 : 2.12) * wind + 0.5 * Math.sin(b) - p.vx) * dt * 3.2
        if (!p.time) p.z += dt * (0.67 + 2.33 * wind)
      } else p.vx += (0.097 + Math.sin(b) * 0.551 + gust * 0.685 - p.vx) * dt * 2.3
      if (!p.time) {
        p.x += dt * p.vx
        p.z += dt * (0.169 + Math.cos(b * 0.78) * 0.337)
        let h = surface(p.x, p.z, p.y)
        p.y -= dt * p.fall * (1 + Math.sin(b * 1.22) * 0.24)
        if (p.y <= h) {
          p.y = h + 0.004
          p.time = 0.001
        }
      } else if ((p.time += dt) > 1.6) {
        if (extra) {
          continue
        }
        p.x = R(-10.525, 8.55)
        p.y = R(7.46, 10.369)
        p.z = R(-4.5, 3.441)
        if (i % 11 === 3) {
          p.x = R(-14, -7.5)
          p.z = R(-0.6, 4.5)
          p.y = R(9, 12)
        }
        p.time = 0
      }
      drawn++
      temp.position.set(p.x, p.y, p.z)
      temp.rotation.set(p.time ? -PI / 2 : b, Math.sin(b * 0.66) * 1.22 * (p.time ? 0 : 1), b * 0.56 + p.a)
      temp.scale.setScalar(p.r)
      temp.updateMatrix()
      snow.setMatrixAt(drawn - 1, temp.matrix)
      alpha.setX(
        drawn - 1,
        (extra ? Math.min(1, (duration - age) * 1.33, (age - p.delay) * 6) : 1) *
          p.opacity *
          Math.min(1, 1.6 - p.time) *
          Math.max(0.1, Math.min(1, (14.7 - Math.abs(p.x)) * 0.28)),
      )
    }
    snow.count = drawn
    alpha.needsUpdate = true
    snow.instanceMatrix.needsUpdate = true
    return changed
  }
  return {
    shake,
    update,
    set density(value) {
      density = Math.round((value * heavy) / 100)
    },
    get state() {
      return { ages: [...ages], density, count: snow.count }
    },
  }
}
