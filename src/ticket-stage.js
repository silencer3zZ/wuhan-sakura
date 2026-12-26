import { T, CONFIG, PI, TAU, texture, group } from './kit.js'
import { ticketFace, ticketStub, envelope, seal, checked, shadow } from './ticket-art.js'
const { width: W, height: H, seam: S, entry } = CONFIG.ticket
const B = W - S
const { clamp, smoothstep: ramp } = T.MathUtils
function fade(v, a, b) {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3
}
function petals(scene) {
  const list = [],
    geo = new T.PlaneGeometry(1, 1)
  const image = texture(64, 64, (c) => {
    c.fillStyle = '#fff'
    c.beginPath()
    c.moveTo(32, 61)
    c.bezierCurveTo(7, 50, 2, -6, 24, 3)
    c.lineTo(32, 14)
    c.lineTo(40, 3)
    c.bezierCurveTo(62, -6, 57, 50, 32, 61)
    c.fill()
  })
  for (let i = 0; i < 188; i++) {
    const o = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: image,
        color: ['#fffaf4', '#ffc9d8', '#f09db9', '#ffc4cf'][i % 4],
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        depthTest: false,
      }),
    )
    o.frustumCulled = false
    o.visible = false
    o.renderOrder = 30 + (i % 3)
    scene.add(o)
    list.push({ o, t: 0 })
  }
  let index = 0
  function burst(x, y, type, w, h) {
    const count = type === 'snow' ? 116 : type === 'letter' ? 31 : 4
    for (let i = 0; i < count; i++) {
      const p = list[index++ % list.length],
        r = Math.random,
        a = r() * TAU
      const rain = type === 'snow',
        letter = type === 'letter'
      p.x = rain ? (r() - 0.5) * w : x + (letter ? (r() - 0.5) * w : 0)
      p.y = rain ? h / 2 + r() * h * 0.6 : y
      p.z = r() * 10
      p.vx = rain ? 100 + r() * 60 : Math.cos(a) * (letter ? 320 : 185) + 55
      p.vy = rain ? -h * (0.31 + 0.48 * r()) : letter ? 110 + r() * 315 : Math.sin(a) * 214 + 46
      p.gravity = rain ? h * 0.28 : letter ? 440 : 470
      p.angle = a
      p.speed = (r() - 0.5) * 11
      p.size = (rain ? 14 : letter ? 12 : 5) * (r() * 0.86 + 0.5)
      p.life = rain ? 2.45 : letter ? 1.95 : 0.9
      p.t = p.life
      p.o.visible = true
    }
  }
  function tick(dt, scale) {
    for (const p of list) {
      if (p.t <= 0) continue
      p.t -= dt
      if (p.t <= 0) {
        p.o.visible = false
        continue
      }
      p.angle += p.speed * dt
      p.x += dt * (p.vx + Math.sin(p.angle) * 38)
      p.y += dt * p.vy
      p.vy -= dt * p.gravity
      const m = p.size * scale
      p.o.scale.set(m, m * 1.39, 1)
      p.o.position.set(p.x * scale, p.y * scale, 400 + p.z)
      p.o.rotation.set(0.5 * Math.sin(p.angle), p.angle * 0.73, p.angle)
      p.o.material.opacity = ramp(p.t, 0, 0.57)
    }
  }
  return {
    tick,
    burst,
    clear() {
      for (const p of list) {
        p.o.visible = false
        p.t = 0
      }
    },
  }
}
export function ticketStage() {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 8000)
  camera.position.z = 3600
  const dust = petals(scene)
  const root = group(scene),
    letter = group(root),
    pass = group(root),
    fold = group(letter)
  function panel(owner, map, x, y, w, h, order, geo) {
    const m = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const o = new T.Mesh(geo || new T.PlaneGeometry(w, h), m)
    o.position.set(x, -y, 0)
    o.frustumCulled = false
    o.renderOrder = order
    owner.add(o)
    return o
  }
  const scrim = panel(scene, null, 0, 0, 2, 2, 0)
  scrim.material.color.set('#10192c')
  const envelopeShadow = panel(letter, shadow(1300, 610), W / 2, 305, 1480, 790, 2)
  const back = panel(letter, envelope('back'), W / 2, 305, 1300, 610, 3)
  const front = panel(letter, envelope('front'), W / 2, 305, 1300, 610, 17)
  const top = panel(fold, envelope('flap'), W / 2, 195, 1300, 390, 18)
  const wax = panel(fold, seal(), W / 2, 359, 186, 186, 19)
  const mainShadow = panel(pass, shadow(S, H), S / 2, H / 2, S + 180, H + 180, 4)
  const stubShadow = panel(pass, shadow(B, H), S + B / 2, H / 2, B + 180, H + 180, 5)
  const main = panel(pass, null, S / 2, H / 2, S, H, 7)
  const stamp = panel(pass, checked(), 382, 281, 190, 190, 10)
  stamp.rotation.z = 0.27
  const stubGeo = new T.PlaneGeometry(B, H, 26, 112)
  const stub = panel(pass, ticketStub(), S + B / 2, H / 2, B, H, 9, stubGeo)
  stubGeo.setAttribute(
    'color',
    new T.BufferAttribute(new Float32Array(stubGeo.attributes.position.count * 3), 3),
  )
  stub.material.vertexColors = true
  const colors = stubGeo.attributes.color,
    pos = stubGeo.attributes.position,
    uv = stubGeo.attributes.uv
  pos.setUsage(T.DynamicDrawUsage)
  colors.setUsage(T.DynamicDrawUsage)
  let w,
    h,
    scale,
    key = '',
    emitted = false,
    lastBridge = 0,
    checkedOnce = false
  function reset(time, period) {
    const token = time + period
    if (key !== token) {
      main.material.map?.dispose()
      main.material.map = ticketFace(time, period)
      main.material.needsUpdate = true
      key = token
    }
    emitted = false
    lastBridge = 0
    checkedOnce = false
    dust.clear()
  }
  function size(width, height, k) {
    w = width
    h = height
    scale = k
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 })
    camera.updateProjectionMatrix()
    scrim.scale.set(w, h, 1)
    root.scale.set(k, k, k)
    root.position.set((-W * k) / 2, (H * k) / 2 + 0.036 * h, 0)
  }

  // Release the seam from the top down, rotating around the last intact bridge.
  function deform(p, release, seconds) {
    const theta = 0.34 * p,
      tip = H * p,
      cos = Math.cos(theta),
      sin = Math.sin(theta)
    const fall = clamp(seconds / 0.59, 0, 1),
      after = Math.max(0, seconds - 0.59)
    const bounce = Math.exp(-after * 6) * Math.sin(after * 17)
    const dx = 96 * release + 17 * bounce
    const dy = release * (H * 0.05 + 141 * fall * fall) - 32 * bounce
    const angle = 0.205 * release + 0.18 * Math.sin(PI * fall) + 0.13 * bounce
    const c = Math.cos(angle),
      s = Math.sin(angle),
      roll = 1 - release,
      bend = Math.sin(PI * fall)
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i),
        v = 1 - uv.getY(i),
        x = u * B,
        y = v * H
      const free = Math.max(0, tip - y),
        distance = (x * 0.92 + free) / (B + tip)
      const curve = Math.sin(PI * u * 0.85)
      const lift = p * (67 * curve + (41 * free) / H + 16 * Math.sin(v * PI) * u)
      const pullX = free * sin + x * (cos - 1) - p * 16 * curve + p * 21 * distance
      const pullY = free * (1 - cos) + x * sin + p * 64 * distance + p * 14 * curve
      const ox = x - B / 2,
        oy = y - H / 2
      const torn = (free > 0 || release > 0) && u === 0 ? Math.sin(i * 32.74) * 1.18 : 0
      pos.setXYZ(
        i,
        ox * c + pullX * roll - oy * s + dx + torn,
        -oy * c - pullY * roll - ox * s - dy,
        lift * roll + bend * curve * 49,
      )
      const shade =
        1 +
        roll * p * (0.16 * Math.sin(PI * 1.9 * u) - 0.38 * Math.exp(-u * 10) - 0.13 * v) +
        0.077 * curve * bend
      colors.setXYZ(i, shade, shade, shade)
    }
    pos.needsUpdate = colors.needsUpdate = true
    stubShadow.position.set(S + B / 2 + dx + roll * p * 56, -H / 2 - dy - roll * p * 72 - 14 * bend, 0)
    stubShadow.rotation.z = -theta * roll - angle
    stubShadow.material.opacity = 0.59 - 0.35 * bend - Math.max(0, p) * 0.31 * roll
  }
  function render(renderer, state, dt, reduce) {
    const { age, p, detached, after, exit } = state
    const rise = fade(age, 0, 0.82),
      open = fade(age, 0.76, 1.68),
      slide = fade(age, 1.48, 2.53)
    const arrive = ramp(age, 2.34, entry)
    const offset = (1 - rise) * ((h / scale) * 0.63 + 470)
    const letterY = -65 + offset + slide * 556 + arrive * 299
    const visible = 1 - ramp(age, 2.11, 2.73)
    const release = detached ? ramp(after, 0, 0.43) : 0
    const fit = 1 - Math.max(0, 1 - (w * 0.826) / (W * scale)) * ramp(after, 0, 0.32)
    root.scale.setScalar(scale * fit)
    root.position.x = (-W * scale * fit) / 2
    const show = ramp(age, 0, 0.48) * (1 - exit)
    root.position.y = h * 0.036 + (H * scale * fit) / 2 - exit * h * 0.13
    letter.position.y = -letterY
    fold.rotation.x = -open * PI
    top.renderOrder = open < 0.5 ? 18 : 1
    wax.renderOrder = open < 0.5 ? 19 : 1
    for (const o of [back, front, top, wax, envelopeShadow]) o.material.opacity = visible * show
    front.material.opacity *= 0.983
    wax.material.opacity *= 1 - ramp(open, 0.26, 0.5)
    top.material.color.setScalar(1 - 0.26 * Math.sin(PI * open))
    scrim.material.opacity = show * 0.57
    pass.position.y = -offset + slide * 114 - arrive * 114
    pass.position.x = -59 * release
    pass.rotation.z = 0.033 * Math.sin(slide * PI) - 0.024 * Math.sin(arrive * PI)
    main.material.opacity = stub.material.opacity = show
    mainShadow.material.opacity = 0.77 * ramp(age, 1.88, 2.42) * show
    deform(p, release, detached ? after : 0)
    stubShadow.material.opacity *= ramp(age, 1.88, 2.42) * show
    if (!emitted && age >= 1.46) {
      emitted = true
      if (!reduce) dust.burst(0, H / 2 - letterY, 'letter', 984, h / scale)
    }
    const bridge = Math.floor(p * 28)
    if (!reduce && !detached && bridge > lastBridge) {
      for (let k = lastBridge; k < bridge; k++) dust.burst(S - W / 2, H / 2 - 24 - k * 15.86, 'tear', 0, 0)
    }
    lastBridge = bridge
    if (detached && !checkedOnce) {
      checkedOnce = true
      if (!reduce) {
        for (let k = 18; k < 28; k++) dust.burst(S - W / 2, H / 2 - 22 - k * 15.86, 'tear', 0, 0)
        dust.burst(0, 0, 'snow', w / scale, h / scale)
      }
    }
    const t = Math.max(0, after - 0.24)
    stamp.visible = detached && t > 0
    stamp.material.opacity = 0.93 * ramp(t, 0, 0.106) * show
    stamp.scale.setScalar(
      1 +
        0.8 * (1 - ramp(t, 0, 0.15)) -
        0.128 * Math.exp(-Math.max(0, t - 0.15) * 10) * Math.sin(Math.max(0, t - 0.15) * 36),
    )
    dust.tick(dt, scale)
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.autoClear = true
  }
  return { reset, size, render }
}
