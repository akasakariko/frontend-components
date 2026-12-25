import * as T from 'three'

// Cross-sections run from snout to peduncle. Each ring follows the tangent
// at its own point on the flight arc, so the tail trails the head.
export function createWhale() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(840, 400)
  const camera = new T.OrthographicCamera(240, 660, -85, -285, 1, 400)
  camera.position.z = 200
  const scene = new T.Scene()
  const rings = 88,
    sides = 24
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(
    new Float32Array((rings + 1) * (sides + 1) * 3),
    3,
  )
  const uv = [],
    index = []
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j <= sides; j++) {
      const a = i * (sides + 1) + j,
        b = a + sides + 1
      uv.push(i / rings, j / sides)
      if (i < rings && j < sides) index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  geo.setAttribute('position', pos)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying vec2 v;
  void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;
  float hash(vec2 p){return fract(sin(dot(p,vec2(71.3,43.7)))*12331.39);}
  void main(){
   float u=v.x, h=cos(v.y*6.283185);
   vec3 c=mix(vec3(.35,.47,.61),vec3(.68,.80,.87),smoothstep(-.55,1.,h));
   vec2 cell=floor(vec2(u*38.,(h+.18*sin(u*23.))*9.));
   c+=.057*step(.76,hash(cell))+.026*(hash(gl_FragCoord.xy)-.5);
   float mouth=h+.20+u*.85;
   if(mouth<0. && u<.58){
    c=mix(vec3(.87,.9,.94),c,smoothstep(.23,.58,u));
    c-=.10*step(.75,sin(mouth*36.))*smoothstep(.04,.1,u);
   }
   if(abs(mouth)<.026 && u<.23)c*=.57;
   if(length(vec2((u-.16)*10.,h+.12))<.064)c=vec3(.16,.24,.32);
   c=mix(c,vec3(.25,.34,.43),smoothstep(.965,.999,abs(h)));
   gl_FragColor=vec4(c,1.);
  }`,
  })
  const body = new T.Mesh(geo, material)
  body.frustumCulled = false
  scene.add(body)
  const profile = [
    0, 10, 14, 16, 17, 17.4, 17, 16, 14.5, 13, 11, 9, 7, 5, 4, 3, 3,
  ]
  function spine(t, u) {
    const phase = 1.36 * (t - 4.66) - u * 4.16
    const a = Math.max(-2.24, Math.min(2.24, phase * 0.454))
    return [
      469 + 134 * Math.sin(a),
      152 + 100 * (1 - Math.cos(a)) + 8 * Math.sin(t * 3 - 6 * u) * u ** 4,
    ]
  }
  function fin(ctx, t, u, path, flip = 1) {
    const [x, y] = spine(t, u),
      [x1, y1] = spine(t, u - 0.012)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(y1 - y, x1 - x))
    ctx.scale(1, flip)
    ctx.fillStyle = '#7895b2'
    ctx.strokeStyle = '#364e68'
    ctx.lineWidth = 0.9
    const shape = new Path2D(path)
    ctx.fill(shape)
    ctx.stroke(shape)
    ctx.restore()
  }
  return function draw(ctx, t) {
    if (t < 2 || t > 10.9) return
    for (let i = 0; i <= rings; i++) {
      const u = i / rings,
        [x, y] = spine(t, u),
        [x1, y1] = spine(t, u - 0.002)
      const a = Math.atan2(y1 - y, x1 - x)
      const n = Math.min(15, Math.floor(u * 16)),
        r = T.MathUtils.lerp(profile[n], profile[n + 1], u * 16 - n)
      for (let j = 0; j <= sides; j++) {
        const angle = (j * 2 * Math.PI) / sides,
          h = r * Math.cos(angle)
        pos.setXYZ(
          i * (sides + 1) + j,
          x + h * Math.sin(a),
          -y + h * Math.cos(a),
          r * Math.sin(angle),
        )
      }
    }
    pos.needsUpdate = true
    renderer.render(scene, camera)
    fin(
      ctx,
      t,
      1,
      'M6 -2 Q-4 -17 -22 -23 Q-15 -10 -10 0 Q-16 11 -22 23 Q-4 19 6 2Z',
    )
    fin(ctx, t, 0.65, 'M12 -8 Q0 -18 -10 -17 Q-4 -13 -9 -7Z')
    ctx.drawImage(renderer.domElement, 240, 85, 420, 200)
    fin(ctx, t, 0.32, 'M5 10 C-6 13 -18 26 -25 34 Q-10 31 9 16')
    if (t > 4.98 && t < 6.55) {
      const k = (t - 4.98) / 1.57,
        [x, y] = spine(t, 0.29)
      ctx.save()
      ctx.globalAlpha = Math.sin(Math.PI * k)
      ctx.fillStyle = '#fff'
      for (let i = 0; i < 55; i++) {
        const f = (i * 0.618 + k) % 1
        ctx.beginPath()
        ctx.arc(
          x - 44 * f + Math.sin(i * 19) * f * 9,
          y - 16 - 92 * f + 28 * f * f,
          1 + 2 * (1 - f),
          0,
          7,
        )
        ctx.fill()
      }
      ctx.restore()
    }
  }
}
