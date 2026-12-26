import { T, CONFIG } from './kit.js'
// One multisampled beauty pass. Reuse its depth and mip chain for contact shade,
// highlight diffusion and a light falloff in focus across the miniature.
export function finishing(renderer, camera) {
  const supports = renderer.extensions.has('EXT_color_buffer_float')
  const mobile = CONFIG.mobile
  const mask = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const white = new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false })
  let lastLayer = -1,
    dirty = true
  const matrix = new T.Matrix4(),
    previous = matrix.clone()
  const beauty = new T.WebGLRenderTarget(1, 1, {
    type: supports ? T.HalfFloatType : T.UnsignedByteType,
    samples: mobile || !supports ? 0 : Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1),
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const screen = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const uniforms = {
    outline: { value: 0 },
    selected: { value: mask.texture },
    widthPx: { value: 1 },
    colorBuffer: { value: beauty.texture },
    depthBuffer: { value: beauty.depthTexture },
    size: { value: new T.Vector2() },
    focus: { value: 0 },
    night: { value: 1 },
    reading: { value: 0 },
  }
  const shader = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `
 varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,
    fragmentShader: `
 uniform sampler2D colorBuffer,depthBuffer,selected;uniform float outline,widthPx;
 uniform vec2 size;
 uniform float focus,night,reading;
 varying vec2 coord;
 float depth(vec2 uv){return 38.4/(480.-texture2D(depthBuffer,uv).x*479.92);}
 float jitter(vec2 p){return fract(52.982*.999*fract(dot(p,vec2(.06711,.005838))));}
 vec3 scatter(float level){
 vec3 c=textureLod(colorBuffer,coord,level).rgb;
 return max(c-vec3(.57,.494,.482),0.);
 }
 void main(){
 vec4 sample0=textureLod(colorBuffer,coord,0.);
 float d=depth(coord);
 vec3 rgb=sample0.rgb;
 if(d<470.){
 float ao=0.;
 float theta=jitter(gl_FragCoord.xy)*6.283;
 vec2 dir=vec2(cos(theta),sin(theta));
 float radius=clamp(size.y*.47/d,4.,26.);
 for(int i=0;i<${mobile ? 7 : 16};i++){
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 float frac=(float(i)+.5)/${mobile ? 7 : 16}.;
 float diff=d-depth(coord+dir*(1.+radius*frac*frac)/size);
 ao+=smoothstep(.009,.092,diff)*(1.-smoothstep(.12,.69,diff));
 }
 rgb*=1.-ao*${mobile ? 0.106 : 0.0465};
 float blur=.35*smoothstep(2.2,7.76,abs(focus-d));
 rgb=mix(rgb,textureLod(colorBuffer,coord,1.04).rgb,blur);
 }
 vec3 bloom=.089*scatter(2.32)+.146*scatter(3.786)+.181*scatter(5.23);
 rgb=rgb*1.01+bloom;
 vec3 roll=max(rgb-.675,0.);
 rgb=min(rgb,vec3(.675))+.325*(1.-exp(-roll/.325));
 gl_FragColor=vec4(rgb,sample0.a);
 if(reading>0.){
 vec4 soft=textureLod(colorBuffer,coord,clamp(log2(size.y*.009),1.,4.));
 gl_FragColor=mix(gl_FragColor,vec4(min(soft.rgb,vec3(1.)),soft.a),reading*.98);
 }
 #include <colorspace_fragment>
 if(d>470.)gl_FragColor.rgb*=mix(smoothstep(.0,.07,max(rgb.r,max(rgb.g,rgb.b)))*.79+.21,1.,reading);
 // Suppress light fringes introduced by encoding premultiplied edges over the pale sky.
 gl_FragColor.rgb=mix(min(gl_FragColor.rgb,vec3(gl_FragColor.a)),gl_FragColor.rgb,night);
 if(outline>0.){
   float base=texture2D(selected,coord).a,halo=0.;
   vec2 ray=vec2(1.,0.);
   for(int i=0;i<10;i++){
     ray=mat2(.809,.5878,-.5878,.809)*ray;
     vec2 off=ray*widthPx/size;
     halo+=texture2D(selected,coord+off).a*.17+texture2D(selected,coord+off*2.1).a*.045;
   }
   float amount=outline*(1.-base)*smoothstep(.01,1.,halo);
   gl_FragColor=mix(gl_FragColor,vec4(1.,.853,.768,1.),amount);
 }

 }
 `,
  })
  white.onBeforeCompile = (s) => {
    s.uniforms.cover = uniforms.depthBuffer
    s.uniforms.screenSize = uniforms.size
    s.fragmentShader =
      'uniform sampler2D cover;uniform vec2 screenSize;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\n if(gl_FragCoord.z>texture2D(cover,gl_FragCoord.xy/screenSize).x+.000003)discard;',
      )
  }
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader))
  return {
    depth: { texture: beauty.depthTexture, size: uniforms.size.value },
    invalidate() {
      dirty = true
    },
    size() {
      dirty = true
      renderer.getDrawingBufferSize(uniforms.size.value)
      uniforms.widthPx.value = 1.8 * renderer.getPixelRatio()
      mask.setSize(uniforms.size.value.x, uniforms.size.value.y)
      beauty.setSize(uniforms.size.value.x, uniforms.size.value.y)
    },
    render(scene, focus, night, reading, layer, moving) {
      uniforms.reading.value = reading
      uniforms.night.value = night
      uniforms.focus.value = focus
      camera.updateMatrixWorld()
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      const rerender =
        dirty ||
        moving ||
        renderer.shadowMap.needsUpdate ||
        matrix.elements.some((v, i) => Math.abs(v - previous.elements[i]) > 1e-6)
      if (rerender) {
        previous.copy(matrix)
        dirty = false
        renderer.setRenderTarget(beauty)
        renderer.render(scene, camera)
      }
      if (layer && (rerender || layer !== lastLayer)) {
        renderer.setRenderTarget(mask)
        camera.layers.set(layer)
        scene.overrideMaterial = white
        renderer.render(scene, camera)
        scene.overrideMaterial = null
        camera.layers.set(0)
      }
      lastLayer = layer
      uniforms.outline.value = layer > 0 ? (layer >= 5 ? 0.53 : 0.93) : 0
      renderer.setRenderTarget(null)
      renderer.render(screen, cam)
      if (reading < 0.94) {
        renderer.autoClear = false
        camera.layers.set(7)
        renderer.render(scene, camera)
        camera.layers.set(0)
        renderer.autoClear = true
      }
    },
  }
}
