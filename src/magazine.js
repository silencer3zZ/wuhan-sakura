import { T, V, CONFIG, PI } from './kit.js'
import { issues, makePrint } from './prints.js'
import workerSource from '../.prints.worker'
import { paperStage } from './paper.js'
const { travel, turn, paperAspect } = CONFIG.reading
const { clamp, lerp, smoothstep } = T.MathUtils
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const cubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3)
function printAhead(accept) {
  const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
  let worker,
    printed = 0
  function finish() {
    worker?.terminate()
    URL.revokeObjectURL(url)
  }
  function fallback() {
    finish()
    function draw() {
      if (printed >= 4) return
      accept(printed, makePrint(printed))
      printed++
      setTimeout(draw, 70)
    }
    setTimeout(draw, 40)
  }
  try {
    worker = new Worker(url)
    worker.onmessage = ({ data: { i, bitmap } }) => {
      accept(i, bitmap)
      if (++printed === issues.length) finish()
      else worker.postMessage(printed)
    }
    worker.onerror = (e) => {
      e.preventDefault()
      fallback()
    }
    worker.postMessage(0)
  } catch {
    fallback()
  }
}
export function magazine({ canvas, camera, controls, renderer, stop, haltIntro }) {
  const get = (id) => document.getElementById(id)
  const reader = get('reader'),
    main = document.querySelector('main'),
    prev = get('previous'),
    next = get('next'),
    close = get('leave')
  const count = get('count'),
    verse = get('verse'),
    nav = reader.querySelector('nav'),
    invoker = get('open-book')
  const photos = [],
    stage = paperStage(),
    ray = new T.Raycaster(),
    mouse = new T.Vector2()
  const anchor = stop.artwork.getWorldPosition(V()),
    look = V(),
    projected = V()
  const covers = [
    new T.Box3().setFromCenterAndSize(anchor, V(1.39, 2.06, 0.16)),
    new T.Box3().setFromCenterAndSize(
      stop.bench.getWorldPosition(V()).add(V(0, 0.81, 0)),
      V(2.66, 1.14, 0.83),
    ),
  ]
  const blockers = [
    new T.Box3(V(-2.24, 0.25, -0.16), V(8.47, 3.89, 2.54)),
    new T.Box3(V(-8.22, 2.8, -2.68), V(-3.51, 3.06, -0.46)),
  ]
  let page = 0,
    destination = 0,
    flip = null,
    progress = 0,
    mode = 'idle',
    opener = null,
    contact = null,
    gesture = null
  let home = null,
    layout,
    visibility = 0
  const near = new T.Spherical(),
    point = V(),
    cursor = V()
  function updateText() {
    count.textContent = page + 1 + ' / ' + issues.length
    verse.textContent = issues[page].slice(0, 4).join('　')
    prev.disabled = destination === 0
    next.disabled = destination === issues.length - 1
    if (document.activeElement === document.body && mode !== 'idle') close.focus({ preventScroll: true })
  }
  function wall() {
    if (photos[page]) {
      const material = stop.artwork.material
      if (!photos.includes(material.map)) material.map?.dispose()
      material.map = photos[page]
    }
  }
  printAhead((i, bitmap) => {
    const sheet = document.createElement('canvas')
    sheet.width = bitmap.width
    sheet.height = bitmap.height
    sheet.getContext('2d').drawImage(bitmap, 0, 0)
    bitmap.close?.()
    const tex = new T.CanvasTexture(sheet)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    photos[i] = tex
    if (i === page) wall()
  })
  function hit(e) {
    const b = canvas.getBoundingClientRect()
    mouse.set((2 * (e.clientX - b.left)) / b.width - 1, 1 - (2 * (e.clientY - b.top)) / b.height)
    ray.setFromCamera(mouse, camera)
    const beam = ray.ray
    let nearest = Infinity,
      id = -1
    for (let j = 0; j < 2; j++) {
      if (beam.intersectBox(covers[j], cursor)) {
        const d = cursor.distanceTo(beam.origin)
        if (d < nearest) {
          nearest = d
          id = j
        }
      }
    }
    if (id < 0) return -1
    for (const b of blockers)
      if (beam.intersectBox(b, cursor) && cursor.distanceTo(beam.origin) < nearest) return -1
    return id
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight,
      top =
        w / h <= 1.2
          ? reader.querySelector('.mast').getBoundingClientRect().bottom + 14
          : Math.max(13, h * 0.032)
    const bottom = nav.getBoundingClientRect().top - Math.min(24, h * 0.028)
    const height = Math.min(Math.max(100, bottom - top), (w * 0.919) / paperAspect)
    layout = { w, h, height, center: (h - bottom - top) * 0.5 }
    stage.resize(w, h)
    if (home) {
      home.sphere.radius = (controls.maxDistance / 1.65) * home.zoom
      home.view = { ...camera.view }
      home.target.copy(controls.target)
      move()
    }
  }
  function open() {
    if (mode !== 'idle') return
    haltIntro()
    opener = document.activeElement
    controls.enabled = false
    const delta = camera.position.clone().sub(controls.target)
    home = {
      target: controls.target.clone(),
      sphere: new T.Spherical().setFromVector3(delta),
      view: { ...camera.view },
      zoom: delta.length() / (controls.maxDistance / 1.65),
    }
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = true
    canvas.style.cursor = ''
    destination = page
    mode = 'in'
    progress = 0
    main.inert = true
    document.body.classList.add('reading')
    reader.classList.add('live')
    reader.setAttribute('aria-hidden', 'false')
    updateText()
    close.focus({ preventScroll: true })
  }
  function leave() {
    if (mode === 'idle' || mode === 'out') return
    mode = 'out'
    if (flip && flip.t > 0.5) page = flip.to
    flip = null
    destination = page
    wall()
    updateText()
  }
  function move() {
    const k = cubic(progress),
      v = home.view
    const dist = Math.max(5.35, (4.21 * layout.h) / layout.w)
    const r = home.sphere.radius
    // Rotate towards the front before the final approach.
    const a = smoothstep(k, 0, 0.84)
    near.set(r * Math.pow(dist / r, k), lerp(home.sphere.phi, PI / 2, a), home.sphere.theta * (1 - a))
    look.copy(home.target).lerp(anchor, k)
    camera.position.setFromSpherical(near).add(look)
    camera.lookAt(look)
    camera.setViewOffset(
      v.fullWidth,
      v.fullHeight,
      v.offsetX * (1 - k),
      v.offsetY * (1 - k),
      v.width,
      v.height,
    )
    camera.updateMatrixWorld()
    visibility = smoothstep(progress, 0.58, 1)
    reader.style.opacity = visibility
  }
  function reset() {
    progress = 0
    move()
    controls.target.copy(home.target)
    controls.enabled = true
    controls.update()
    home = null
    mode = 'idle'
    reader.classList.remove('live')
    main.inert = false
    document.body.classList.remove('reading')
    if (opener && opener !== document.body) opener.focus({ preventScroll: true })
    else document.activeElement?.blur()
    reader.setAttribute('aria-hidden', 'true')
  }
  function request(dir) {
    if (mode === 'idle' || mode === 'out') return
    destination = clamp(destination + dir, 0, 3)
    updateText()
  }
  function animate(dt) {
    if (mode === 'idle') return
    if (mode === 'in' || mode === 'out') {
      const step = reduced() ? 1 : dt / travel
      if (mode === 'in') progress = Math.min(photos[0] ? 1 : 0.56, progress + step)
      else progress = Math.max(0, progress - step)
      move()
      if (!progress && mode === 'out') {
        reset()
        return
      }
      if (progress === 1) mode = 'open'
    }
    if (mode !== 'open') return
    if (!flip && destination !== page) {
      const to = page + Math.sign(destination - page)
      if (photos[to]) flip = { to, t: 0 }
    }
    if (flip) {
      flip.t += reduced() ? 1 : dt / turn
      if (flip.t >= 1) {
        page = flip.to
        flip = null
        wall()
        updateText()
      }
    }
  }
  function render() {
    if (!visibility || !photos[page]) return
    const { w, h, height, center } = layout
    point.copy(anchor).project(camera)
    projected.copy(anchor)
    projected.y += 1.81
    projected.project(camera)
    const prevHeight = Math.abs(projected.y - point.y) * h * 0.5
    const x = point.x * w * 0.5 * (1 - visibility),
      y = lerp(point.y * h * 0.5, center, visibility)
    stage.draw(
      renderer,
      x,
      y,
      lerp(prevHeight, height, visibility),
      visibility,
      photos[page],
      flip ? photos[flip.to] : null,
      flip ? smoothstep(flip.t, 0, 1) : 0,
      flip ? Math.sign(flip.to - page) : 1,
    )
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) {
      contact = null
      return
    }
    const id = hit(e)
    contact = id < 0 ? null : { id, x: e.clientX, y: e.clientY, pointer: e.pointerId }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (contact && Math.hypot(e.clientX - contact.x, e.clientY - contact.y) > 7) contact = null
    if (!e.buttons && mode === 'idle') canvas.style.cursor = hit(e) >= 0 ? 'pointer' : ''
  })
  canvas.addEventListener('pointercancel', () => (contact = null))
  canvas.addEventListener('pointerup', (e) => {
    const p = contact
    contact = null
    if (p && p.pointer === e.pointerId && p.id === hit(e) && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8)
      open()
  })
  invoker.onclick = open
  for (const [button, action] of [
    [close, leave],
    [prev, () => request(-1)],
    [next, () => request(1)],
  ]) {
    let touch = null,
      handled = -Infinity
    button.addEventListener('pointerdown', (e) => {
      touch = e.pointerType === 'touch' && e.isPrimary ? [e.clientX, e.clientY] : null
    })
    button.addEventListener('pointerup', (e) => {
      if (touch && !button.disabled && Math.hypot(touch[0] - e.clientX, touch[1] - e.clientY) < 12) {
        handled = e.timeStamp
        action()
      }
      touch = null
    })
    button.addEventListener('pointercancel', () => (touch = null))
    button.addEventListener('click', (e) => {
      if (e.detail === 0 || e.timeStamp - handled > 550) action()
    })
  }
  window.addEventListener('keydown', (e) => {
    if (mode === 'idle') return
    if (e.key === 'Escape') leave()
    if (e.key === 'ArrowLeft') request(-1)
    if (e.key === 'ArrowRight') request(1)
    if (['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault()
  })
  reader.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && !e.target.closest('button')) gesture = [e.clientX, e.clientY]
  })
  reader.addEventListener('pointerup', (e) => {
    if (gesture) {
      const dx = e.clientX - gesture[0]
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - gesture[1]) * 1.4) request(-Math.sign(dx))
    }
    gesture = null
  })
  reader.addEventListener('pointercancel', () => (gesture = null))
  reader.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return
    const enabled = [prev, next, close].filter((b) => !b.disabled)
    const index = enabled.indexOf(document.activeElement)
    e.preventDefault()
    enabled[(index + (e.shiftKey ? -1 : 1) + enabled.length) % enabled.length].focus()
  })
  resize()
  return {
    resize,
    animate,
    render,
    get active() {
      return mode !== 'idle'
    },
    get opacity() {
      return visibility
    },
    get state() {
      return {
        mode,
        page,
        destination,
        flip: flip?.t ?? null,
        loaded: photos.length,
        targets: covers.map((b) => b.getCenter(V()).project(camera).toArray()),
        position: camera.position.toArray(),
      }
    },
    image: (i) => photos[i].image.toDataURL('image/png'),
  }
}
