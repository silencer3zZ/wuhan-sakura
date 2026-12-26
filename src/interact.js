import { T, V, CONFIG } from './kit.js'

export function interact({ camera, canvas, reading, ticket, pair, vehicle, shelter, rain, center }) {
  const get = (id) => document.getElementById(id)
  const tip = get('tip'),
    main = document.querySelector('main'),
    pureButton = get('pure'),
    show = get('shower'),
    panel = get('density-panel'),
    slider = get('density'),
    value = get('density-value')
  const groups = [vehicle, shelter.frame, shelter.bench, shelter.sign, ...pair.map((t) => t.root)]
  const names = [
    '领取一张樱花车票',
    '翻阅樱花季杂志',
    '在春天里坐一会儿',
    '樱花站 · 武汉',
    '轻摇一树春天',
    '轻摇一树春天',
  ]
  groups.forEach((g, i) =>
    g.traverse((o) => {
      if (
        o.isMesh &&
        (!o.material.transparent || Math.abs(o.rotation.x) < 1) &&
        o.material.blending !== T.AdditiveBlending
      )
        o.layers.enable(i + 1)
    }),
  )
  let pure = false,
    hover = 0,
    touchTimer,
    tap = null,
    pending = null
  const ray = new T.Raycaster(),
    uv = new T.Vector2(),
    probe = V(),
    disk = new T.Sphere(V(-2.916, 3.077, -0.62), 0.54)
  const sign = new T.Box3(V(-3.51, 1.99, -0.74), V(-2.32, 2.54, -0.48)),
    pole = new T.Box3(V(-3.07, 0.22, -0.76), V(-2.76, 2.01, -0.51))
  const trunks = pair.map(
    ({ center: c }) => new T.Box3(V(c.x - 0.47, 0.2, c.z - 0.45), V(c.x + 0.47, 6, c.z + 0.45)),
  )
  const roof = new T.Box3(V(-8.22, 2.8, -2.68), V(-3.51, 3.06, -0.46))
  const active = () => reading.active || ticket.active
  function hit(e) {
    if (pure || active()) return 0
    uv.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(uv, camera)
    const r = ray.ray
    let layer = 0,
      nearest = Infinity
    const book = reading.hit(e)
    if (book >= 0) {
      layer = book + 2
      nearest = r.origin.distanceTo(groups[book + 1].getWorldPosition(probe))
    }
    if (r.intersectsSphere(disk) || r.intersectsBox(sign) || r.intersectsBox(pole)) {
      const d = r.origin.distanceTo(disk.center)
      if (d < nearest) {
        layer = 4
        nearest = d
      }
    }
    const bus = ticket.hit(e)
    if (bus && bus < nearest) {
      nearest = bus
      layer = 1
    }
    if (r.intersectBox(roof, probe)) nearest = Math.min(nearest, r.origin.distanceTo(probe))
    for (const [id, t] of pair.entries()) {
      if (r.intersectBox(trunks[id], probe)) {
        const d = probe.distanceTo(r.origin)
        if (d < nearest) {
          layer = id + 5
          nearest = d
        }
      }
      for (const p of t.tips) {
        if (r.distanceSqToPoint(p) > 0.29) continue
        const d = p.distanceTo(r.origin)
        if (d < nearest) {
          nearest = d
          layer = id + 5
        }
      }
    }
    return layer
  }
  function hide() {
    pending = null
    hover = 0
    tip.classList.remove('show')
    canvas.style.cursor = ''
    clearTimeout(touchTimer)
  }
  function display(id, e) {
    if (!id) {
      hide()
      return
    }
    if (id !== hover) {
      hover = id
      tip.textContent = names[id - 1]
      tip.classList.add('show')
      canvas.style.cursor = 'pointer'
    }
    const x = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 13))
    const y = e.clientY < 65 ? e.clientY + 18 : e.clientY - 53
    tip.style.transform = 'translate(' + x + 'px,' + y + 'px)'
  }
  function menu(open) {
    panel.hidden = !open
    show.setAttribute('aria-expanded', String(open))
    hide()
  }
  function toggle(v) {
    menu(false)
    main.inert = pure = v
    document.body.classList.toggle('pure', v)
    center(v)
  }
  function density() {
    const v = +slider.value
    value.value = v ? v + '%' : '关闭'
    slider.setAttribute('aria-valuetext', value.value)
    panel.style.setProperty('--progress', v + '%')
    panel.style.setProperty('--fraction', v / 100)
    rain.density = v
  }
  slider.value = Math.round((100 * CONFIG.rain.count) / CONFIG.rain.heavy)
  slider.oninput = density
  density()
  show.onclick = () => menu(panel.hidden)
  pureButton.onclick = () => toggle(true)
  window.addEventListener('keydown', (e) => {
    if (active() || e.key !== 'Escape') return
    if (pure) toggle(false)
    else if (!panel.hidden) {
      menu(false)
      show.focus()
    }
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!get('tools').contains(e.target) && !panel.hidden) menu(false)
    },
    true,
  )
  canvas.addEventListener('pointerdown', (e) => {
    hide()
    tap =
      e.isPrimary && !e.button && !active()
        ? { id: hit(e), x: e.clientX, y: e.clientY, key: e.pointerId }
        : null
  })
  canvas.addEventListener('pointermove', (e) => {
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null
    if (!e.buttons && e.pointerType !== 'touch' && !active() && !pure) pending = e
  })
  canvas.addEventListener('pointerup', (e) => {
    const t = tap
    tap = null
    if (!t || t.key !== e.pointerId || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8 || active()) return
    if (pure) {
      toggle(false)
      return
    }
    if (!t.id || hit(e) !== t.id) return
    if (t.id === 1) ticket.open()
    else if (t.id <= 3) reading.open()
    else {
      if (t.id >= 5) rain.shake(t.id - 5)
      display(t.id, e)
      touchTimer = setTimeout(hide, e.pointerType === 'touch' ? 1250 : 1750)
    }
  })
  canvas.addEventListener('pointercancel', () => {
    tap = null
    hide()
  })
  for (const event of ['pointerleave', 'wheel']) canvas.addEventListener(event, hide)
  window.addEventListener('blur', hide)
  window.addEventListener('resize', hide)
  return {
    update() {
      if (active() && hover) hide()
      if (pending) {
        const event = pending
        pending = null
        display(hit(event), event)
      }
      return hover
    },
    get pure() {
      return pure
    },
    get state() {
      return {
        pure,
        hover,
        sign: disk.center.clone().project(camera).toArray(),
        trees: pair.map((t) =>
          t.center
            .clone()
            .add(V(0, 7.65, 1))
            .project(camera)
            .toArray(),
        ),
      }
    },
  }
}
