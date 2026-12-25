import { createWhale } from './whale.js'
import { town } from './town.js'

const canvas = document.querySelector('canvas'),
  button = canvas.parentElement
canvas.width = 1364
canvas.height = 1024
const c = canvas.getContext('2d', { alpha: false })
c.scale(2, 2)
c.imageSmoothingEnabled = false
const photo = new Image()
photo.src = './carriage.webp'
await photo.decode()
const whale = createWhale(),
  street = town()
const panes = new Path2D(
  'M254 122 Q254 102 275 102 H488 L490 284 H278 Q254 282 254 258Z M505 96 H619 Q640 96 640 118 L642 258 Q642 282 618 283 H506Z M0 147H59L48 251Q49 264 60 271L50 279H0Z M66 149H72V258L55 253Z',
)
const head = new Path2D(
  'M286 284L297 275 Q281 268 297 241 C302 205 324 201 344 210 L371 231 Q385 244 371 261 L381 285 L378 293 L294 292Z',
)
const sky = c.createLinearGradient(0, 100, 0, 270)
sky.addColorStop(0, '#a9d6ec')
sky.addColorStop(1, '#e8f2f6')
function cloud(x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  const p = new Path2D(
    'M-60 66 Q-64 46 -40 47 Q-41 31 -25 32 Q-27 17 -17 17 Q-19 5 -7 5 Q-2 -4 8 2 Q17 1 18 13 Q36 14 30 28 Q47 31 38 49 Q56 45 62 68Z',
  )
  c.fillStyle = '#fffefc'
  c.fill(p)
  c.lineWidth = 0.65
  c.strokeStyle = '#6c8290'
  c.stroke(p)
  c.clip(p)
  c.fillStyle = '#cbdbe6'
  c.fill(
    new Path2D(
      'M-70 0L-4 0L-14 9L5 13L-9 14L-12 23L5 21L16 29L-3 28L-11 35L7 43L2 48L25 61L20 80H-70Z',
    ),
  )
  for (let i = 0; i < 40; i++)
    c.fillRect(28 * Math.sin(i * 23) - 6, i * 1.6, Math.sin(i) * 8, 1.1)
  c.restore()
}
const wave = (t, n) => Math.sin((2 * Math.PI * t * n) / 15)
function draw(t) {
  c.drawImage(photo, 0, 0)
  c.save()
  c.clip(panes)
  c.fillStyle = sky
  c.fillRect(0, 85, 682, 210)
  const drift = 3 * wave(t, 1)
  cloud(29 + drift, 214, 0.84)
  cloud(256 + drift, 148, 0.38)
  cloud(482 + drift, 220, 0.77)
  cloud(530 + drift, 216, 0.75)
  c.fillStyle = '#fff'
  c.fillRect(348 + drift, 154, 12, 2)
  c.fillRect(361 + drift, 156, 7, 1)
  c.save()
  c.clip(new Path2D('M240 85H660V222Q579 211 531 246H377L240 226Z'))
  whale(c, t)
  c.restore()
  cloud(370 + drift, 185, 1.05)
  cloud(608 + drift, 203, 0.88)
  street(c, t)
  c.strokeStyle = '#48596988'
  c.lineWidth = 0.65
  for (const h of [117, 121, 138]) {
    c.beginPath()
    c.moveTo(0, h + 4)
    c.quadraticCurveTo(381, h + wave(t, 6) * 15, 682, h - 6)
    c.stroke()
  }
  c.fillStyle = '#fff2'
  c.fillRect(505, 96, 57, 185)
  c.fillStyle = '#e8ffff18'
  c.fillRect(0, 137, 682, 22)
  // A nearby support crosses the windows much faster than the skyline.
  const post = 781 - ((t + 0.94) % 3.75) * 252
  const shade = c.createLinearGradient(post - 17, 0, post + 17, 0)
  shade.addColorStop(0, '#33435500')
  shade.addColorStop(0.5, '#28374a7d')
  shade.addColorStop(1, '#33435500')
  c.fillStyle = shade
  c.fillRect(post - 17, 90, 34, 202)
  c.restore()
  c.save()
  c.translate(337, 285)
  c.rotate(0.02 * wave(t, 3) + 0.008 * wave(t, 7))
  c.translate(-337, -285 + 1.5 * wave(t, 5))
  c.clip(head)
  c.imageSmoothingEnabled = false
  c.drawImage(photo, 0, 0)
  c.restore()
  // Long moving shadows from structures alongside the tracks.
  for (const [start, duration, w] of [
    [3, 2, 135],
    [8.5, 2.2, 160],
    [12.4, 2.6, 580],
  ]) {
    const k = (t - start) / duration
    if (k < 0 || k > 1) continue
    const x = 770 - (w + 930) * k
    c.save()
    c.transform(1, 0, -0.13, 1, 42, 0)
    const g = c.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, '#10213600')
    g.addColorStop(0.25, '#10213643')
    g.addColorStop(0.73, '#10213646')
    g.addColorStop(1, '#10213600')
    c.fillStyle = g
    c.fillRect(x, 286, w, 228)
    c.restore()
  }
}
let elapsed = 0,
  last,
  frame
function tick(now) {
  if (last !== undefined) elapsed = (elapsed + (now - last) / 1000) % 15
  last = now
  draw(elapsed)
  frame = requestAnimationFrame(tick)
}
function play(active) {
  cancelAnimationFrame(frame)
  last = undefined
  button.setAttribute(
    'aria-label',
    active ? 'Pause animation' : 'Play animation',
  )
  if (active) frame = requestAnimationFrame(tick)
  else frame = 0
}
button.onclick = () => play(!frame)
document.addEventListener('visibilitychange', () => {
  last = undefined
})
draw(6)
play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
