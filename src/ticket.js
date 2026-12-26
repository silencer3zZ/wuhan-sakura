import { T, V, CONFIG } from './kit.js'
import { ticketStage } from './ticket-stage.js'
const { width: W, height: H, seam: S, threshold, entry } = CONFIG.ticket
const { smoothstep: ramp, clamp } = T.MathUtils
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export function boardingPass({ canvas, camera, controls, renderer, vehicle, reading, clock, haltIntro }) {
  const get = (id) => document.getElementById(id)
  const shell = get('ticket'),
    close = get('ticket-close'),
    tear = get('tear'),
    hint = get('ticket-hint')
  const main = document.querySelector('main'),
    access = get('ticket-key')
  const ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    dot = V()
  const bounds = new T.Box3(V(-2.31, 0, -0.41), V(8.55, 4.55, 2.82))
  const parts = []
  vehicle.traverse((o) => {
    if (o.isMesh && (o.isInstancedMesh || o.geometry.type !== 'PlaneGeometry' || Math.abs(o.rotation.x) < 1))
      parts.push(o)
  })
  const s = { age: 0, p: 0, detached: false, after: 0, exit: 0 }
  let mode = 'idle',
    scale = 1,
    drag = null,
    tap = null,
    elastic = 0,
    stage,
    amount,
    focus,
    minute,
    period,
    time
  const hit = (e) => {
    if (reading.active || mode !== 'idle') return false
    cursor.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(cursor, camera)
    return ray.ray.intersectsBox(bounds) && ray.intersectObjects(parts, false).length > 0
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight
    scale = Math.min((w * (w < 660 ? 0.91 : 0.808)) / W, (h * 0.49) / H, 1.04)
    amount = clamp(scale * W * 0.226, 84, 239)
    stage?.size(w, h, scale)
    Object.assign(tear.style, {
      left: w / 2 + (S - W / 2) * scale + 'px',
      top: h * 0.464 - (H / 2) * scale + 'px',
      width: (W - S) * scale + 'px',
      height: H * scale + 'px',
    })
    hint.style.top = Math.min(h - 51, h * 0.464 + H * 0.5 * scale + clamp(87 * scale, 44, 98)) + 'px'
  }
  function open() {
    if (mode !== 'idle' || reading.active) return
    haltIntro()
    focus = document.activeElement
    controls.enabled = false
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = true
    minute = Math.round(clock.state.minute)
    period = minute < 16 * 60 ? '晴樱' : minute < 19.5 * 60 ? '暮樱' : '夜樱'
    time = [Math.floor(minute / 60), minute % 60].map((x) => String(x).padStart(2, '0')).join(':')
    get('ticket-description').textContent =
      '花开的这一站。江城春日到东湖樱园。2026年3月25日 ' + time + ' ' + period
    stage ??= ticketStage()
    stage.reset(time, period)
    Object.assign(s, { age: 0, p: 0, detached: false, after: 0, exit: 0 })
    mode = 'enter'
    drag = null
    tear.hidden = true
    main.inert = true
    canvas.style.cursor = ''
    shell.classList.add('live')
    shell.setAttribute('aria-hidden', 'false')
    document.body.classList.add('ticket-open')
    hint.classList.remove('done')
    hint.style.opacity = 0
    hint.querySelector('span').textContent = '轻轻向右下方拉动副券'
    resize()
    close.focus({ preventScroll: true })
  }
  function clearDrag() {
    const id = drag?.id
    drag = null
    if (id != null && tear.hasPointerCapture(id)) tear.releasePointerCapture(id)
    shell.classList.remove('dragging')
  }
  function dismiss() {
    if (mode === 'idle' || mode === 'exit') return
    mode = 'exit'
    clearDrag()
    tear.hidden = true
  }
  function finish() {
    mode = 'idle'
    shell.classList.remove('live')
    document.body.classList.remove('ticket-open')
    main.inert = false
    controls.enabled = true
    if (focus && focus !== document.body) focus.focus({ preventScroll: true })
    else document.activeElement?.blur()
    shell.setAttribute('aria-hidden', 'true')
  }
  function detach() {
    if (s.detached || mode === 'exit') return
    s.detached = true
    mode = 'checked'
    s.after = 0
    clearDrag()
    tear.hidden = true
    if (document.activeElement === document.body) close.focus({ preventScroll: true })
  }
  function pointerMove(e) {
    if (!drag || drag.id !== e.pointerId || mode !== 'pull') return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    // Project the pull onto the down-right diagonal. Moving back closes the gap.
    const delta = (x * 0.59 + y * 0.81 - 0.33 * Math.max(0, -x) - 0.33 * Math.max(0, -y)) / amount
    s.p = clamp(drag.start + delta, 0, threshold)
    if (s.p >= threshold) detach()
  }
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type === 'pointerup') pointerMove(e)
    if (mode !== 'pull') return
    mode = 'return'
    elastic = 0
    clearDrag()
  }
  tear.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button || !['ready', 'return'].includes(mode)) return
    e.preventDefault()
    mode = 'pull'
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: s.p }
    tear.setPointerCapture(e.pointerId)
    shell.classList.add('dragging')
  })
  tear.addEventListener('pointermove', pointerMove)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    tear.addEventListener(name, release)
  tear.addEventListener('click', (e) => {
    if (e.detail === 0 && mode === 'ready') {
      mode = 'key'
      s.p = 0
    }
  })
  close.onclick = dismiss
  close.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') dismiss()
  })
  access.onclick = open
  window.addEventListener('keydown', (e) => {
    if (mode === 'idle') return
    if (e.key === 'Escape') {
      e.preventDefault()
      dismiss()
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      ;(document.activeElement === close && !tear.hidden ? tear : close).focus({ preventScroll: true })
    }
  })
  canvas.addEventListener('pointerdown', (e) => {
    tap = e.isPrimary && !e.button && hit(e) ? [e.clientX, e.clientY, e.pointerId] : null
  })
  canvas.addEventListener('pointermove', (e) => {
    if (tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 7) tap = null
    if (!e.buttons && hit(e)) canvas.style.cursor = 'pointer'
  })
  canvas.addEventListener('pointercancel', () => (tap = null))
  canvas.addEventListener('pointerup', (e) => {
    const start = tap
    tap = null
    if (
      start &&
      start[2] === e.pointerId &&
      Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8 &&
      hit(e)
    )
      open()
  })
  window.addEventListener('resize', resize)
  function tick(dt) {
    if (mode === 'idle') return
    const fast = reduced()
    if (mode === 'exit') {
      s.exit = fast ? 1 : Math.min(1, s.exit + dt / 0.32)
      if (s.exit >= 1) {
        finish()
        return
      }
    } else if (mode === 'enter') {
      s.age = fast ? entry : Math.min(entry, s.age + dt)
      if (s.age >= entry) {
        mode = 'ready'
        tear.hidden = false
      }
    } else if (mode === 'return') {
      if (fast) s.p = 0
      for (let t = dt; t > 0; t -= 0.008) {
        const step = Math.min(t, 0.008)
        elastic += (-203 * s.p - 18.5 * elastic) * step
        s.p += elastic * step
      }
      if ((Math.abs(s.p) < 0.0015 && Math.abs(elastic) < 0.042) || fast) {
        mode = 'ready'
        s.p = 0
      }
    } else if (mode === 'key') {
      s.p = Math.min(threshold, s.p + dt * 1.35)
      if (s.p >= threshold || fast) detach()
    } else if (s.detached) s.after = fast ? 2 : Math.min(4, s.after + dt)
    let opacity = ramp(s.age, entry - 0.31, entry)
    if (s.detached) {
      if (s.after < 0.21) opacity = 1 - ramp(s.after, 0, 0.21)
      else {
        if (!hint.classList.contains('done')) {
          hint.classList.add('done')
          hint.querySelector('span').textContent = '春天已抵达，欢迎来到武汉。'
        }
        opacity = ramp(s.after, 0.21, 0.72)
      }
    }
    hint.style.opacity = opacity * (1 - s.exit)
    shell.style.opacity = 1 - s.exit
  }
  return {
    tick,
    render(dt) {
      if (mode !== 'idle') stage.render(renderer, s, dt, reduced())
    },
    get active() {
      return mode !== 'idle'
    },
    get opacity() {
      return mode === 'idle' ? 0 : ramp(s.age, 0, 0.64) * (1 - s.exit)
    },
    get state() {
      dot.set(3.21, 1.86, 2.481).project(camera)
      return { ...s, mode, amount, time, period, target: dot.toArray() }
    },
  }
}
