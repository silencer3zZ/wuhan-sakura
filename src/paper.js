import { T, CONFIG, texture } from './kit.js'
// Roll around a moving cylinder and reveal the back of the sheet.
export function paperStage() {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 9000)
  camera.position.z = 4000
  function sheet(w, h, z, params, curled = false) {
    const common = { transparent: true, depthWrite: false, ...params }
    const m = params.uniforms ? new T.ShaderMaterial(common) : new T.MeshBasicMaterial(common)
    const o = new T.Mesh(new T.PlaneGeometry(w, h, curled ? 120 : 1, curled ? 18 : 1), m)
    o.frustumCulled = false
    o.renderOrder = z
    o.position.z = z
    ;(z ? book : scene).add(o)
    return o
  }
  const book = new T.Group()
  scene.add(book)
  const scrim = sheet(2, 2, 0, { color: '#0b1426' })
  const shadow = sheet(1.34, 1.2, 1, {
    map: texture(512, 720, (c) => {
      c.shadowColor = '#130a1ad9'
      c.shadowBlur = 35
      c.shadowOffsetY = 14
      c.fillStyle = '#15101d'
      c.fillRect(65, 60, 382, 600)
    }),
  })
  const leaves = [2, 3, 4].map((z) => {
    const o = sheet(1, 1, z, { color: z === 4 ? '#fff8ec' : '#ede0c9' })
    o.position.set(0.004 * (5 - z), -0.003 * (5 - z), z)
    return o
  })
  const uniforms = {
    printMap: { value: null },
    phase: { value: 0 },
    direction: { value: 1 },
    visibility: { value: 1 },
    below: { value: null },
  }
  const under = sheet(1, 1, 5, {
    uniforms,
    vertexShader: `varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D below;uniform float phase,direction,visibility;
 varying vec2 st;
 void main(){
 float u=direction>0.?st.x:1.-st.x;
 float x=u+.10*(1.-st.y)-(1.12-1.49*phase);
 float shade=.32*exp(-abs(x-.088)*11.)*sin(3.14159*phase);
 gl_FragColor=vec4(texture2D(below,st).rgb*(1.-shade),visibility);
 #include <colorspace_fragment>
 }`,
  })
  sheet(
    1,
    1,
    6,
    {
      uniforms,
      side: T.DoubleSide,
      depthWrite: true,
      vertexShader: `
 varying vec2 st; varying float angle;
 uniform float phase,direction;
 void main(){
 st=uv;vec3 p=position;
 float u=direction>0.?uv.x:1.-uv.x;
 float boundary=1.12-1.49*phase-.10*(1.-uv.y);
 float d=max(0.,u-boundary);
 float r=.105;
 angle=min(3.14159,d/r);
 float excess=max(0.,d-r*3.14159);
 p.x+=direction*(r*sin(angle)-excess-d);
 p.y+=.056*(r*sin(angle)-excess-d);
 p.z+=r*(1.-cos(angle))+.05*excess;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
      fragmentShader: `
 varying vec2 st; varying float angle;
 uniform float phase,visibility; uniform sampler2D printMap;
 void main(){
 vec3 ink=texture2D(printMap,st).rgb;
 vec3 paper=mix(vec3(.985,.901,.796),ink,.1);
 vec3 col=mix(ink,paper,smoothstep(1.41,1.72,angle));
 col*=1.+.145*sin(angle*2.)-.27*sin(angle);
 gl_FragColor=vec4(col,visibility*(1.-smoothstep(.66,1.,phase)));
 #include <colorspace_fragment>
 }`,
    },
    true,
  )
  return {
    resize(w, h) {
      Object.assign(camera, { left: -w / 2, right: w / 2, bottom: -h / 2, top: h / 2 })
      camera.updateProjectionMatrix()
      scrim.scale.set(w, h, 1)
    },
    draw(renderer, x, y, h, k, current, next, progress, direction) {
      const width = h * CONFIG.reading.paperAspect
      book.position.set(x, y, 0)
      // Keep page depth independent of viewport size to avoid near-plane clipping.
      book.scale.set(width, h, 100)
      scrim.material.opacity = 0.54 * k
      shadow.material.opacity = k
      for (const o of leaves) o.material.opacity = k
      uniforms.printMap.value = current
      uniforms.phase.value = progress
      uniforms.direction.value = direction
      uniforms.visibility.value = k
      uniforms.below.value = next
      under.visible = !!next
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(scene, camera)
      renderer.autoClear = true
    },
  }
}
