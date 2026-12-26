import { T, CONFIG, C, V, warm } from './kit.js'
import { paint, rose, lamp } from './bus.js'
const { lerp, smoothstep } = T.MathUtils
const format = (m) => [Math.floor(m / 60), m % 60].map((v) => String(v).padStart(2, '0')).join(':')
const targetColor = new T.Color()
const mix = (out, a, b, t) => out.set(a).lerp(targetColor.set(b), t)

function bindLighting(scene) {
  const lamps = [],
    materials = new Set()
  function walk(o, channel = 0) {
    if (o.name === 'headlights') channel = 1
    if (o.name === 'landscape') channel = 2
    if (o.isPointLight) lamps.push({ o, channel, power: o.intensity, color: o.color.clone() })
    const m = o.material
    if (m?.blending === T.AdditiveBlending) lamps.push({ m, channel, opacity: m.opacity })
    if (m?.name) materials.add(m)
    o.children.forEach((child) => walk(child, channel))
  }
  walk(scene)
  return (levels, weights) => {
    const [interior, , garden] = levels
    for (const l of lamps) {
      const s = levels[l.channel]
      if (l.o) {
        l.o.intensity = l.power * s
        l.o.color.copy(l.color).lerp(targetColor.set('#fff0d6'), (1 - s) * 0.52)
      } else l.m.opacity = l.opacity * s
    }
    for (const m of materials) {
      if (m.name === 'warmGlass') {
        m.opacity = 0.12 + 0.88 * interior
        mix(m.color, '#bbdbed', '#ffffff', interior)
      }
      if (m.name === 'busSign') mix(m.color, '#642e45', '#ffffff', smoothstep(interior, 0.51, 0.91))
      if (m.name === 'gardenLamp') mix(m.color, '#908b84', '#fff8cc', garden)
      if (m.name === 'petals') {
        mix(m.color, '#f4acc3', '#ffcfb2', weights.y)
        m.color.lerp(targetColor.set('#ffffff'), weights.z)
      }
    }
    mix(warm.color, '#ded7ca', '#ffedbd', interior)
    lamp.emissiveIntensity = 1.2 * interior
    paint.emissiveIntensity = 0.09 + 0.91 * interior
  }
}
export function timeControl({ scene, key, rim, hemi, renderer, weights }) {
  const frames = CONFIG.time.frames
  const panel = document.querySelector('#clock'),
    range = panel.querySelector('input'),
    out = panel.querySelector('output')
  const buttons = Array.from(panel.querySelectorAll('button'))
  const ink = document.body.style,
    sky = document.getElementById('sky').style
  const bind = bindLighting(scene)
  const skyNames = ['center', 'sky', 'edge-sky', 'corner', 'haze', 'sun']
  const local = [0, 0, 0],
    temp = new T.Color()
  const color = (a, b, t) => '#' + mix(temp, a, b, t).getHexString()
  const sun = V(),
    fill = V()
  let minute = +range.value,
    motion = null,
    displayed = -1
  function apply(value) {
    minute = value
    const idx = frames.findIndex((f) => f.minute >= value)
    const a = frames[Math.max(0, idx - 1)],
      b = frames[idx]
    const u = a === b ? 0 : (value - a.minute) / (b.minute - a.minute)
    // Keep movement through keyframes continuous without stopping at every anchor.
    const t = lerp(u, smoothstep(u, 0, 1), 0.53)
    const blend = (x, y) => lerp(x, y, t)
    sun.fromArray(a.sun).lerp(fill.fromArray(b.sun), t)
    key.position.copy(sun).normalize().multiplyScalar(21)
    key.shadow.intensity = blend(a.shadow, b.shadow)
    renderer.shadowMap.needsUpdate = true
    weights.set(...a.bloom).lerp(fill.fromArray(b.bloom), t)
    rim.position.set(6 - 14 * weights.y, 11 - 4 * weights.y, -12 + 25 * weights.y + 24 * weights.x)
    for (const [obj, slot] of [
      [key, 'key'],
      [rim, 'rim'],
    ]) {
      mix(obj.color, a[slot][0], b[slot][0], t)
      obj.intensity = blend(a[slot][1], b[slot][1])
    }
    mix(hemi.color, a.hemi[0], b.hemi[0], t)
    mix(hemi.groundColor, a.hemi[1], b.hemi[1], t)
    hemi.intensity = blend(a.hemi[2], b.hemi[2])
    mix(scene.fog.color, a.fog, b.fog, t)
    mix(paint.color, C[a.paint] ?? a.paint, C[b.paint] ?? b.paint, t)
    mix(rose.color, a.trim, b.trim, t)
    for (let i = 0; i < 3; i++) local[i] = blend(a.lamps[i], b.lamps[i])
    bind(local, weights)
    skyNames.forEach((name, i) => {
      const alpha = i === 4 ? 0.73 : i === 5 ? blend(a.halo, b.halo) : 1
      sky.setProperty(
        '--' + name,
        color(a.sky[i], b.sky[i], t) +
          Math.round(alpha * 255)
            .toString(16)
            .padStart(2, '0'),
      )
    })
    sky.setProperty('--sun-x', blend(a.sunX, b.sunX) + '%')
    // Keep a readable ink color at every stationary slider value. CSS eases the theme handoff.
    const sunset = weights.y,
      dark = value >= 1143 ? 1 : 0
    const twilight = 1 - smoothstep(Math.abs(value - 1143), 0, 57)
    for (const [name, morning, dusk, night] of [
      ['ivory', '#293c56', '#592f44', '#fff3e5'],
      ['ink', '#46546a', '#643642', '#f3dfd8'],
      ['pink', '#a04863', '#8b3e49', '#ffd2df'],
      ['gold', '#855535', '#774130', '#ecd1a2'],
    ]) {
      const tone = dark ? night : color(morning, dusk, sunset)
      ink.setProperty('--' + name, color(tone, dark ? '#fffaf2' : '#171728', twilight * 0.91))
    }
    ink.setProperty('--shade', dark ? '#15223576' : '#fff6ee55')
    const m = Math.round(value)
    if (displayed !== m) {
      displayed = m
      const label = format(m),
        frac = (m - Number(range.min)) / (range.max - range.min)
      range.value = m
      range.setAttribute('aria-valuetext', label)
      out.value = label
      panel.style.setProperty('--progress', frac * 100 + '%')
      panel.style.setProperty('--fraction', frac)
      for (const button of buttons) button.setAttribute('aria-pressed', String(+button.dataset.minute === m))
    }
  }
  for (const button of buttons)
    button.addEventListener('click', () => {
      const target = Number(button.dataset.minute)
      if (matchMedia('(prefers-reduced-motion:reduce)').matches || minute === target) {
        motion = null
        apply(target)
      } else
        motion = {
          start: minute,
          target,
          elapsed: 0,
          duration: CONFIG.time.transition * (0.56 + (0.44 * Math.abs(target - minute)) / 780),
        }
    })
  range.addEventListener('pointerdown', () => (motion = null))
  range.addEventListener('input', () => {
    motion = null
    apply(range.valueAsNumber)
  })
  window.addEventListener('resize', () => apply(minute))
  apply(minute)
  return {
    update(dt) {
      if (!motion) return
      motion.elapsed += dt
      const t = Math.min(1, motion.elapsed / motion.duration)
      apply(t === 1 ? motion.target : lerp(motion.start, motion.target, smoothstep(t, 0, 1)))
      if (t === 1) motion = null
    },
    get state() {
      return {
        minute,
        moving: !!motion,
        paint: paint.color.getHexString(),
        sun: key.position.toArray(),
        levels: local.slice(),
        flowers: weights.toArray(),
        fog: scene.fog.color.getHexString(),
      }
    },
  }
}
