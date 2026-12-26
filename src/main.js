import { boardingPass } from './ticket.js'
import { magazine } from './magazine.js'
import { T, CONFIG, C, V, PI } from './kit.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { base, stop } from './stop.js'
import { bus } from './bus.js'
import { trees, floret } from './trees.js'
import { finishing } from './finish.js'
import { timeControl } from './time.js'
import { petals } from './rain.js'
const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const scene = new T.Scene(),
  conf = CONFIG.camera,
  camera = new T.PerspectiveCamera(conf.fov, 1, 0.08, 480)
const finish = finishing(renderer, camera)
renderer.info.autoReset = false
const controls = new OrbitControls(camera, canvas)
controls.enablePan = false
controls.enableDamping = true
controls.dampingFactor = 0.075
controls.minPolarAngle = 0.611
controls.maxPolarAngle = PI / 2 - 0.091
controls.rotateSpeed = 0.732
const key = new T.DirectionalLight('#dfdeff', CONFIG.lights.key)
key.position.set(-9, 15, 7)
key.castShadow = true
key.shadow.mapSize.set(2048, 2048)
key.shadow.normalBias = 0.025
key.shadow.bias = -0.00022
Object.assign(key.shadow.camera, { left: -13, right: 13, top: 12, bottom: -10, near: 0.5, far: 42 })
const rim = new T.DirectionalLight('#fdc9ce', 1.633)
rim.position.set(6, 11, -12)
const hemi = new T.HemisphereLight('#c0d9ff', '#977a9b', CONFIG.lights.sky)
scene.add(key, rim, hemi)
base(scene)
const shelter = stop(scene, floret)
const vehicle = bus(scene, floret)
const weights = trees(scene)
const rain = petals(scene)
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
let distance,
  dir = V(),
  starting = !matchMedia('(prefers-reduced-motion:reduce)').matches
function layout() {
  const w = innerWidth,
    h = innerHeight,
    a = w / h,
    stack = a <= 1.2
  const clearance = h - document.getElementById('clock').getBoundingClientRect().top + 12
  const shift = Math.max(0, (clearance / h - 0.007) * 0.5)
  const share = stack ? 0.928 : 0.697,
    fullHeight = stack
      ? a >= 0.75
        ? Math.min(0.7, 0.98 - clearance / h - 0.13)
        : Math.min(0.47, 0.86 - clearance / h - 0.23)
      : 0.938 * (0.94 - clearance / h)
  camera.aspect = a
  camera.setViewOffset(
    w,
    h,
    stack ? 0 : -0.141 * w,
    stack ? (a >= 0.75 ? -0.008 : -0.006) * h : shift * h,
    w,
    h,
  )
  distance = Math.max(22.16 / (share * a), 15.11 / fullHeight) / 2 / Math.tan((conf.fov * PI) / 360)
  controls.minDistance = Math.max(12, distance * 0.34)
  controls.maxDistance = distance * 1.65
  controls.target.set(-0.345, 4.187, -0.21)
  dir.setFromSphericalCoords(1, PI / 2 - conf.elevation, conf.azimuth)
  camera.position.copy(controls.target).addScaledVector(dir, distance)
  scene.fog = new T.Fog(C.mist, distance * 0.97, distance + 49)
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(4200000 / (w * h))))
  renderer.setSize(w, h, false)
  finish.size()
  controls.update()
}
layout()
window.addEventListener('resize', layout)
const clock = timeControl({ scene, key, rim, hemi, renderer, weights })
const reading = magazine({
  canvas,
  camera,
  controls,
  renderer,
  stop: shelter,
  haltIntro: () => (starting = false),
})
window.addEventListener('resize', reading.resize)
const ticket = boardingPass({
  canvas,
  camera,
  controls,
  renderer,
  vehicle,
  reading,
  clock,
  haltIntro: () => (starting = false),
})
controls.addEventListener('start', () => (starting = false))
let elapsed = 0,
  last = 0
function draw(t) {
  let dt = last ? Math.min((t - last) / 1000, 0.06) : 0
  last = t
  elapsed += dt
  if (starting) {
    const k = Math.min(elapsed / conf.duration, 1)
    camera.position.copy(controls.target).addScaledVector(dir, distance * (1 + 0.193 * (1 - ease(k))))
    if (k === 1) starting = false
  }
  if (reading.active) reading.animate(dt)
  else if (!ticket.active) controls.update()
  ticket.tick(dt)
  const focus = controls.getDistance()
  scene.fog.near = Math.max(distance, focus) * 0.97
  scene.fog.far = Math.max(distance, focus) + 49
  if (!ticket.active) clock.update(dt)
  rain(elapsed, dt)
  renderer.info.reset()
  finish.render(scene, focus, weights.z, Math.max(reading.opacity, ticket.opacity))
  reading.render()
  ticket.render(dt)
}
renderer.setAnimationLoop(draw)
if (location.search.includes('review')) {
  window.studio = {
    poster: reading.image,
    get stats() {
      return {
        ...renderer.info.render,
        time: clock.state,
        reading: reading.state,
        ticket: ticket.state,
        elapsed,
        distance,
        radius: controls.getDistance(),
        azimuth: controls.getAzimuthalAngle(),
      }
    },
    view(target, offset) {
      starting = false
      controls.enabled = false
      controls.minDistance = 0.1
      controls.target.set(...target)
      camera.position.copy(controls.target).add(V(...offset))
      camera.clearViewOffset()
      camera.updateProjectionMatrix()
      controls.update()
      document.querySelector('main').hidden = true
    },
    stop() {
      renderer.setAnimationLoop(null)
    },
  }
}
