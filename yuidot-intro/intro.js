import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { stickers, face, signature, letters, kana, roman } from './art.js'

const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => (1 - Math.cos(Math.PI * clamp(v))) / 2
const mix = T.MathUtils.lerp
const loader = new SVGLoader()
const paths = (d) =>
  loader.parse('<svg><path d="' + d + '"/></svg>').paths[0].subPaths

export function mountIntro(canvas, { original = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.setClearColor(0xffffff)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-401, 401, 256, -256, 1, 2000)
  camera.position.set(401, -256, 1000)
  const sun = new T.DirectionalLight(0xffffff, 1.35)
  sun.castShadow = true
  sun.position.set(246, 160, 950)
  sun.target.position.set(401, -256, 0)
  Object.assign(sun.shadow.camera, {
    left: -500,
    right: 500,
    top: 400,
    bottom: -400,
    far: 1800,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.00025
  scene.add(sun, sun.target, new T.AmbientLight(0xffffff, 2.1))
  const floor = new T.Mesh(
    new T.PlaneGeometry(2000, 2000),
    new T.ShadowMaterial({ opacity: 0.15 }),
  )
  floor.position.set(401, -256, 0)
  floor.receiveShadow = true
  scene.add(floor)
  const ink = new T.MeshStandardMaterial({ color: 0x303032, roughness: 0.75 })
  const paper = new T.MeshStandardMaterial({ color: 0xfafafa })
  const orange = new T.MeshStandardMaterial({ color: 0xff9a1c })
  const sphere = new T.SphereGeometry(1, 20, 12)
  function group(parent = scene) {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  function mesh(parent, geometry, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, mat)
    m.position.set(x, -y, z)
    m.castShadow = true
    parent.add(m)
    return m
  }
  function dot(parent, x, y, r, z = 5, mat = ink) {
    const m = mesh(parent, sphere, mat, x, y, z)
    m.scale.setScalar(r)
    return m
  }
  function plate(parent, d, depth, bevel) {
    const geo = new T.ExtrudeGeometry(new T.Shape(paths(d)[0].getPoints(24)), {
      depth,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
    })
    geo.rotateX(Math.PI)
    return mesh(parent, geo, paper, 0, 0, -bevel)
  }
  function line(parent, d, width, z = 5) {
    return paths(d).map((path) => {
      const n = Math.max(4, Math.ceil(path.getLength() / 2))
      const p = path.getSpacedPoints(n).map((v) => new T.Vector3(v.x, -v.y, 0))
      const curve = new T.CatmullRomCurve3(p)
      const geo = new T.TubeGeometry(curve, n, width / 2, 12, false)
      const tube = mesh(parent, geo, ink, 0, 0, z)
      const start = dot(parent, p[0].x, -p[0].y, width / 2, z)
      const tip = dot(parent, p[n].x, -p[n].y, width / 2, z)
      return { curve, geo, tube, start, tip, n }
    })
  }

  const designs = stickers.slice()
  if (!original)
    designs[3] = [
      629,
      118,
      'M505 108 Q504 61 554 62 Q582 60 596 75 Q638 52 669 77 Q700 55 742 74 Q776 87 764 130 Q758 161 702 159 Q663 145 630 161 Q606 170 579 150 Q498 173 505 108Z',
      9,
      kana,
    ]
  const pieces = designs.map(([x, y, edge, w, lines, dots = []]) => {
    const pivot = group(),
      art = group(pivot)
    art.position.set(-x, y, 0)
    plate(art, edge, 4, 5)
    if (!original && x === 629) {
      const label = group(art)
      label.position.set(224, 82, 0)
      label.scale.setScalar(0.86)
      lines.forEach((d) => line(label, d, w, 2))

      return pivot
    }
    lines.forEach((d) => line(art, d, w, 2))
    dots.forEach(([a, b, r]) => dot(art, a, b, r, 2))
    return pivot
  })
  const cat = group(),
    portrait = group(cat)
  portrait.position.set(-254, 250, 0)
  line(portrait, face, 9)
  const fill = plate(
    portrait,
    face.split(' C300')[0] + ' Q298 294 297 256Z',
    1,
    0.5,
  )
  dot(portrait, 325, 264, 5)
  const eyes = [220, 250].map((x) => {
    const eye = group(portrait)
    eye.position.set(x, -249, 0)
    line(eye, 'M0 -5V5', 11)
    return eye
  })
  const logo = group()
  const strokes = line(
    logo,
    original ? signature : kana.join(' '),
    original ? 10 : 9,
  )
  let length = 0
  for (const stroke of strokes) {
    stroke.tube.material = [ink, orange]
    stroke.offset = length
    length += stroke.n + 12
  }
  length -= 12
  if (original)
    for (const [x, y, at] of [
      [404, 210, 0.15],
      [427, 234, 0.54],
      [528, 233, 0.84],
    ]) {
      const cap = dot(logo, x, y, 5)
      cap.userData.at = at
    }
  const accent = dot(logo, 537, 210, 8, 8)
  const period = dot(logo, 613, 275, 8, 8)
  const caption = (original ? letters : roman).map((d, i) => {
    const g = group(logo),
      inner = group(g)
    inner.position.set(-[419, 449, 475, 502, 530, 558][i], 291, 0)
    line(inner, d, 3.6)
    return g
  })
  const flag = group()
  const banner = 'M17 -14L128 51L142 3L179 -31L66 -96Z'
  plate(flag, banner, 4, 2)
  line(flag, banner, 11, 1)
  for (const [x, y] of [
    [128, 51],
    [179, -31],
    [142, 3],
  ])
    dot(flag, x, y, 5.5, 1)
  line(flag, 'M0 0L57 -99', 34, -2)
  line(flag, 'M0 0L57 -99', 12, 10).forEach(({ tube, start, tip }) => {
    tube.material = start.material = tip.material = paper
  })
  for (const [x, y] of [
    [72, -42],
    [97, -48],
    [116, -31],
    [113, -6],
  ])
    dot(flag, x, y, 7)
  line(flag, 'M71 -16L86 -14L87 -2 M86 -14L92 -24', 15)
  const sparks = Array.from({ length: 8 }, () => dot(scene, 0, 0, 4, 26, paper))

  function draw(t) {
    pieces.forEach((p, i) => {
      const [x, y] = stickers[i]
      const enter = ease((t - 0.09 - (i % 3) * 0.035) / 0.8)
      const exit = ease((t - 1.86 - (i === 0 ? 0.12 : 0)) / 0.36)
      const k = enter * (1 - exit)
      p.visible = k > 0.001
      if (!p.visible) return
      const lift = Math.sin(enter * Math.PI)
      p.position.set(
        mix(401, x, k),
        -mix(200, y, k) +
          lift * (i === 0 ? 105 : 32) +
          24 * Math.cos(5 * (t - 1) + i * 0.25) +
          19 * ease((t - 1.1) / 0.4),
        51 + lift * 90 + 17 * Math.sin(6 * t + i),
      )
      p.scale.setScalar(Math.sqrt(k))
      p.rotation.set(
        (1 - enter) * (i === 0 ? 5 : -3) + 0.14 * Math.cos(t * 4 + i),
        (1 - enter) * (i % 2 ? 4 : -4) + exit * 4 + 0.14 * Math.sin(t * 5 + i),
        0.14 * Math.sin(5 * t + i) * (1 - lift),
      )
    })
    sparks.forEach((s, i) => {
      const k = clamp((t - 2.15) / 0.76),
        a = i * 2.4
      s.visible = k > 0 && k < 1
      s.position.set(
        401 + 175 * k * Math.cos(a),
        -256 + 130 * k * Math.sin(a),
        26,
      )
      s.scale.set(19 * (1 - k) + 2, 6 * (1 - k) + 2, 5)
      s.rotation.z = a
    })
    const shift = -126 * (1 - ease((t - 3.42) / 1.6))
    logo.position.set(shift, 0, 9)
    logo.visible = t >= 3.18
    const progress =
      t < 3.68
        ? 0.42 * ease((t - 3.18) / 0.5)
        : t < 4.02
          ? 0.42 + (0.42 * (t - 3.68)) / 0.34
          : 0.84 + 0.16 * ease((t - 4.02) / 0.48)
    const distance = length * (original ? progress : clamp((t - 3.18) / 1.5))
    const cooled =
      distance -
      length *
        (original
          ? 0.22 * (1 - ease((t - 4.12) / 0.43))
          : 0.15 * (1 - ease((t - 4.52) / 0.35)))
    let pen
    for (const [i, stroke] of strokes.entries()) {
      const { curve, geo, n, offset, tip, start, tube } = stroke
      const local = distance - offset
      start.visible = tip.visible = tube.visible = local >= 0
      if (local < 0) continue
      const end = Math.round(Math.min(n, local))
      const black = Math.round(Math.max(0, Math.min(n, cooled - offset)))
      geo.clearGroups()
      if (black) geo.addGroup(0, black * 72, 0)
      if (end > black) geo.addGroup(black * 72, (end - black) * 72, 1)
      pen = curve.getPointAt(Math.min(1, local / n))
      tip.position.set(pen.x, pen.y, 5)
      tip.material = end > black ? orange : ink
      start.material = black ? ink : orange
      if (local > n && strokes[i + 1])
        pen.lerp(strokes[i + 1].curve.getPointAt(0), ease((local - n) / 12))
    }
    for (const cap of logo.children) {
      if (cap.userData.at) cap.visible = cooled / length > cap.userData.at
    }
    accent.visible = original && t > 4.04
    period.visible = t > 5.07
    period.material = t < 5.46 ? orange : ink
    caption.forEach((g, i) => {
      const k = clamp((t - 5.3 - 0.085 * i) / 0.42)
      g.visible = k > 0
      g.position.set(
        -g.children[0].position.x,
        -291 - 23 * (1 - ease(k)),
        12 + 15 * (1 - k),
      )
      g.rotation.x = (1 - k) * 4
      g.scale.setScalar(Math.min(1, k * 2))
    })
    const land = ease((t - 5.17) / 0.81)
    const rise = ease((t - (original ? 3.52 : 3.97)) / 0.43)
    fill.visible = land < 0.99
    cat.visible = t > (original ? 3.56 : 4.01)
    cat.position.set(
      254 + (original ? 205 : 48) * (1 - ease((t - 3.6) / 1.13)),
      -250 +
        rise * 128 * (1 - land) +
        32 * Math.exp(-(((t - 4) / 0.26) ** 2)) * (1 - land) -
        4 * Math.sin(5 * t),
      12 + 86 * (1 - land),
    )
    cat.rotation.set(
      -0.85 * (1 - land) + 3 * (1 - rise),
      0.24 * (1 - land),
      0.09 * (1 - land),
    )
    cat.scale.setScalar(Math.min(1, rise * 2))
    const blink = Math.max(0, 1 - Math.abs(t - 7) / 0.12)
    eyes.forEach((e) => (e.scale.y = 1 - 0.86 * blink))
    flag.visible = t >= 2.15 && t < 5.74
    const pop = ease((t - 2.15) / 0.44),
      leave = ease((t - 5.32) / 0.42)
    const follow = ease((t - 3.03) / 0.15)
    const drop = original ? ease((t - 4.51) / 0.61) : ease((t - 4.68) / 0.39)
    const fx =
      mix(326 + 14 * Math.sin(11 * t), pen.x + shift, follow) +
      drop * (original ? 20 : 43)
    const fy =
      mix(-268 + 16 * Math.sin(10 * t), pen.y, follow) -
      drop * (original ? 57 : 10)
    flag.position.set(
      mix(400, fx, pop) + leave * 120,
      fy,
      40 + 35 * (1 - follow) + leave * 115,
    )
    flag.rotation.set(
      0.14 * Math.sin(t * 12),
      4.9 * (1 - pop) + leave * 4,
      0.17 * Math.sin(t * 8) + leave * 0.6,
    )
    flag.scale.setScalar(Math.min(1, pop * 2) * (1 - leave))
    renderer.render(scene, camera)
  }
  let frame,
    time = 0
  function play() {
    cancelAnimationFrame(frame)
    const start = performance.now()
    function tick(now) {
      time = Math.min(9.3, (now - start) / 1000)
      draw(time)
      if (time < 9.3) frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  const observer = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    const scale = Math.min(w / 802, h / 512)
    Object.assign(camera, {
      left: -w / scale / 2,
      right: w / scale / 2,
      top: h / scale / 2,
      bottom: -h / scale / 2,
    })
    camera.updateProjectionMatrix()
    draw(time)
  })
  observer.observe(canvas)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) draw((time = 9.3))
  else play()
  return {
    play,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scene.traverse((o) => o.geometry?.dispose())
      ;[ink, paper, orange, floor.material].forEach((m) => m.dispose())
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
