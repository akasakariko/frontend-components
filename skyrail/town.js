// Pre-render the repeating street once; only its offset changes per frame.
const width = 1530
export function town() {
  let seed = 37
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const street = document.createElement('canvas')
  street.width = width * 2
  street.height = 600
  const c = street.getContext('2d')
  c.scale(2, 2)
  c.lineWidth = 0.6
  function path(points, color, stroke = '#536575') {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1])
    if (color) {
      c.fillStyle = color
      c.fill()
    }
    c.strokeStyle = stroke
    c.stroke()
  }
  function rect(x, y, w, h, color, border) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
    if (border) {
      c.strokeStyle = border
      c.strokeRect(x, y, w, h)
    }
  }
  function tree(x, y) {
    rect(x - 1, y, 2, 40, '#716c61')
    for (let i = 0; i < 43; i++) {
      const a = rand() * 6.28,
        r = rand() * 13
      c.beginPath()
      c.arc(
        x + r * Math.sin(a),
        y + r * Math.cos(a) * 1.3,
        2 + rand() * 4,
        0,
        7,
      )
      c.fillStyle = ['#b2be90', '#899a7c', '#687968', '#ced29b'][i % 4]
      c.fill()
      c.strokeStyle = '#57615c80'
      c.stroke()
    }
  }
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < width;) {
      const w = 48 + rand() * 42,
        high = rand() < 0.24
      const y = high ? 204 + rand() * 25 : 244 + rand() * 16
      const top = y - 17 * (1 - row)
      c.globalAlpha = row ? 1 : 0.65
      rect(x, top, w, 295 - top, '#f9f8f4', '#677783')
      rect(x, top, w * 0.18, 295 - top, '#b8c2ca')
      if (!high) {
        path(
          [
            x - 4,
            top,
            x + 9,
            top - 11,
            x + w - 12,
            top - 11,
            x + w + 3,
            top,
            x - 4,
            top,
          ],
          rand() < 0.5 ? '#98a6b1' : '#c5c2bb',
        )
        path([x + 9, top - 11, x + w * 0.2, top])
      } else {
        rect(x + 8, top - 6, 13, 6, '#c0cbd1', '#6f7880')
        path([x + 11, top - 6, x + 11, top - 13])
      }
      for (let y = top + 5; y < 281; y += 16) {
        for (let a = x + 4; a < x + w - 8; a += 13) {
          rect(a, y, 8, 8, rand() > 0.3 ? '#63717b' : '#b2c4d0', '#535e6c')
          rect(a + 1, y + 1, 2, 6, '#ffffff73')
          rect(a + 4, y, 1, 8, '#e1e2e1')
        }
        if (high) {
          rect(x - 1, y + 7, w + 2, 4, '#d5d8d9', '#6c7581')
          rect(x, y + 11, w, 2, '#748391')
        }
      }
      x += w + 6 + rand() * 32
      if (rand() < 0.52) tree(x - 10, 259)
    }
  }
  rect(0, 277, width, 10, '#dddeda', '#526172')
  rect(0, 279, width, 2, '#848d90')
  const poles = [0, 196, 390, 571, 799, 996, 1191, 1350, 1530]
  const heights = [185, 157, 191, 168, 185, 161, 189, 171, 185]
  for (let i = 0; i < poles.length - 1; i++) {
    const x = poles[i],
      y = heights[i],
      next = poles[i + 1]
    rect(x - 2, y, 4, 290 - y, '#747f87', '#414f5c')
    rect(x - 1, y, 1, 285 - y, '#c6d2dc')
    rect(x + 2, y + 29, 7, 13, '#929ba3', '#394862')
    path([x - 9, y + 18, x, y + 23, x + 9, y + 18])
    for (let j = 0; j < 5; j++) rect(x - 3, y + 35 + j * 8, 6, 1, '#424850')
    for (const k of [6, 16, 25]) {
      rect(x - 10, y + k, 20, 1.2, '#46505e')
      for (const d of [-8, 7]) rect(x + d, y + k - 3, 2, 3, '#eee', '#555e66')
      for (const h of [0, 3]) {
        c.strokeStyle = '#394959'
        c.lineWidth = 0.55
        c.beginPath()
        c.moveTo(x, y + k + h)
        c.quadraticCurveTo(
          (x + next) / 2,
          (y + heights[i + 1]) / 2 + 29 + k + h,
          next,
          heights[i + 1] + k + h,
        )
        c.stroke()
      }
    }
  }
  // Small variations in ink and paper break up repetitive facades.
  for (let i = 0; i < 9600; i++) {
    rect(
      rand() * width,
      210 + rand() * 76,
      rand() * 5,
      rand() * 1.8,
      rand() < 0.5 ? '#4d56621f' : '#ffffff55',
    )
  }
  return (ctx, t) => {
    ctx.save()
    ctx.globalAlpha = 0.88
    const offset = (340 - (t * width) / 15 + width) % width
    for (const x of [offset - width, offset])
      ctx.drawImage(street, x, 0, width, 300)
    ctx.restore()
  }
}
