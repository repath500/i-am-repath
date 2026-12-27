// Shared pixel-art kit: primitives, a camera, a character rig and a few props.
import { createCanvas, loadImage } from '@napi-rs/canvas'

export const W = 640,
  H = 360 // art resolution, 2 screen pixels per art pixel
export const INK = '101f36',
  CREAM = 'fffaf0',
  ORANGE = 'ff6024'

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a, b, k) => a + (b - a) * k
export const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)
export const step = (t, a, b) => clamp((t - a) / (b - a))
export const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
export const pick = (list, n) => list[Math.floor(hash(n) * list.length)]

// ---------------------------------------------------------------- primitives
export let g // current pixel context
export const use = (ctx) => {
  const before = g
  g = ctx
  return before
}
export const rect = (x, y, w, h, c) => {
  g.fillStyle = '#' + c
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export const oval = (x, y, a, b, c) => {
  for (let v = -Math.floor(b); v <= b; v++) {
    const r = Math.round(
      a * Math.sqrt(Math.max(0, 1 - (v * v) / (b * b + 0.01))),
    )
    if (r > 0) rect(Math.round(x) - r, Math.round(y) + v, r * 2 + 1, 1, c)
  }
}
export const poly = (pts, c) => {
  const ys = pts.map((p) => p[1])
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs = []
    pts.forEach(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length]
      const s = y + 0.5
      if ((y1 <= s && y2 > s) || (y2 <= s && y1 > s))
        xs.push(x1 + ((s - y1) / (y2 - y1)) * (x2 - x1))
    })
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2)
      rect(
        xs[i],
        y,
        Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])),
        1,
        c,
      )
  }
}
export const line = (x1, y1, x2, y2, c, w = 1) => {
  const n = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))),
  )
  for (let i = 0; i <= n; i++)
    rect(mix(x1, x2, i / n), mix(y1, y2, i / n), w, w, c)
}
export const blend = (a, b, k) =>
  [0, 2, 4]
    .map((j) =>
      Math.round(
        mix(
          parseInt(a.slice(j, j + 2), 16),
          parseInt(b.slice(j, j + 2), 16),
          k,
        ),
      )
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
export const alpha = (a) =>
  Math.round(clamp(a) * 255)
    .toString(16)
    .padStart(2, '0')

// 5x7 letters, one number per row
const FONT = Object.fromEntries(
  `A:14,17,17,31,17,17,17 B:30,17,17,30,17,17,30 C:14,17,16,16,16,17,14 D:30,17,17,17,17,17,30
E:31,16,16,30,16,16,31 F:31,16,16,30,16,16,16 G:14,17,16,23,17,17,15 H:17,17,17,31,17,17,17
I:14,4,4,4,4,4,14 J:7,2,2,2,2,18,12 K:17,18,20,24,20,18,17 L:16,16,16,16,16,16,31
M:17,27,21,21,17,17,17 N:17,25,21,19,17,17,17 O:14,17,17,17,17,17,14 P:30,17,17,30,16,16,16
Q:14,17,17,17,21,18,13 R:30,17,17,30,20,18,17 S:15,16,16,14,1,1,30 T:31,4,4,4,4,4,4
U:17,17,17,17,17,17,14 V:17,17,17,17,17,10,4 W:17,17,17,21,21,27,17 X:17,17,10,4,10,17,17
Y:17,17,10,4,4,4,4 Z:31,1,2,4,8,16,31 0:14,17,19,21,25,17,14 1:4,12,4,4,4,4,14
2:14,17,1,6,8,16,31 3:30,1,1,14,1,1,30 4:2,6,10,18,31,2,2 5:31,16,30,1,1,17,14
6:14,16,16,30,17,17,14 7:31,1,2,4,8,8,8 8:14,17,17,14,17,17,14 9:14,17,17,15,1,1,14
x:0,0,17,10,4,10,17 &:12,18,20,8,21,18,13 ;:0,4,4,0,4,4,0 -:0,0,0,31,0,0,0
.:0,0,0,0,0,12,12 !:4,4,4,4,4,0,4 ?:14,17,1,6,4,0,4 (:2,4,8,8,8,4,2 ):8,4,2,2,2,4,8
{:6,4,4,24,4,4,6 }:12,4,4,3,4,4,12 +:0,4,4,31,4,4,0 =:0,0,31,0,31,0,0 >:8,4,2,1,2,4,8
/:1,1,2,4,8,16,16`
    .split(/\s+/)
    .map((s) => [s[0], s.slice(2).split(',').map(Number)]),
)
export const text = (str, x, y, c, s = 1) => {
  for (let ch of str) {
    if (ch === 'Á') {
      rect(x + 2 * s, y - 2 * s, s, s, c)
      rect(x + 3 * s, y - 3 * s, s, s, c)
      ch = 'A'
    }
    const rows = FONT[ch]
    if (rows)
      rows.forEach((bits, j) => {
        for (let i = 0; i < 5; i++)
          if (bits & (16 >> i)) rect(x + i * s, y + j * s, s, s, c)
      })
    x += 6 * s
  }
}
export const width = (str, s = 1) => str.length * 6 * s - s
export const layer = (w, h, draw) => {
  const canvas = createCanvas(w, h),
    before = use(canvas.getContext('2d'))
  draw()
  use(before)
  return canvas
}

export const centred = (str, x, y, c, s = 1) =>
  text(str, Math.round(x - width(str, s) / 2), y, c, s)

// ---------------------------------------------------------------- the camera
// Draws a pixel world, then frames it from (x, y) at any zoom >= 1. Whole-pixel
// enlargement first, a smooth settle second: slow moves glide, pixels stay even.
const world = createCanvas(W + 4, H + 4),
  crisp = createCanvas(2600, 1500)
export function shoot(ctx, { x = 320, y = 180, zoom = 1 }, draw) {
  const vw = W / zoom,
    vh = H / zoom,
    left = x - vw / 2,
    top = y - vh / 2,
    x0 = Math.floor(left),
    y0 = Math.floor(top),
    k = Math.ceil(2 * zoom - 1e-6)
  const w = world.getContext('2d'),
    before = use(w)
  w.setTransform(1, 0, 0, 1, 0, 0)
  w.globalAlpha = 1
  w.imageSmoothingEnabled = false
  w.clearRect(0, 0, W + 4, H + 4)
  w.translate(-x0, -y0)
  draw()
  use(before)
  const cw = Math.min(W + 4, Math.ceil(vw) + 2),
    ch = Math.min(H + 4, Math.ceil(vh) + 2),
    c = crisp.getContext('2d')
  c.imageSmoothingEnabled = false
  c.clearRect(0, 0, cw * k + 2, ch * k + 2)
  c.drawImage(world, 0, 0, cw, ch, 0, 0, cw * k, ch * k)
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(crisp, (left - x0) * k, (top - y0) * k, vw * k, vh * k, 0, 0, 1280, 720)
  ctx.restore()
}
export function vignette(ctx, strength = 0.5, color = '#0b1628') {
  const edge = ctx.createRadialGradient(640, 330, 340, 640, 360, 820)
  edge.addColorStop(0, color + '00')
  edge.addColorStop(1, color + alpha(strength))
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, 1280, 720)
}
// piecewise eased camera track: [[time, value], ...]
export const track = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++)
    if (t < keys[i][0]) {
      const k = step(t, keys[i - 1][0], keys[i][0])
      return mix(keys[i - 1][1], keys[i][1], k * k * (3 - 2 * k))
    }
  return keys.at(-1)[1]
}
export const back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 // overshoot

// ---------------------------------------------------------------- people
const thick = (x1, y1, x2, y2, w, c) => {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
  for (let i = 0; i <= n; i++) {
    const x = mix(x1, x2, i / n) - w / 2,
      y = mix(y1, y2, i / n) - w / 2
    rect(x + 1, y, w - 2, w, c)
    rect(x, y + 1, w, w - 2, c)
  }
}
const joint = (ax, ay, tx, ty, l1, l2, bend) => {
  const dx = tx - ax,
    dy = ty - ay,
    d = clamp(Math.hypot(dx, dy), 0.01, l1 + l2 - 0.1),
    a = Math.atan2(dy, dx),
    b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend
  return [
    ax + Math.cos(a + b) * l1,
    ay + Math.sin(a + b) * l1,
    ax + Math.cos(a) * d,
    ay + Math.sin(a) * d,
  ]
}
const limb = (pts, w, c, tip, tipC) => {
  for (const [grow, col] of [
    [2, INK],
    [0, c],
  ])
    for (let i = 0; i + 3 < pts.length; i += 2)
      thick(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], w + grow, col)
  if (tip) {
    const [x, y] = pts.slice(-2)
    oval(x, y, tip, tip, INK)
    oval(x, y, tip - 1, tip - 1, tipC)
  }
}
export const RAY = {
  skin: 'f59952', hair: '121b31', style: 'messy',
  top: 'ff641e', lit: 'ffb050', dark: 'bf3d21', legs: '35507c', shoes: 'fffaf0', hood: true,
}
function headSide(x, y, f, o, t) {
  const { skin, hair, style } = o,
    shade = blend(skin, '7a2f2a', 0.3),
    lit = blend(skin, 'ffe5b6', 0.35)
  const blink = hash(Math.floor(t * 6) + (o.id ?? 0) * 31) > 0.95
  if (style === 'long') {
    oval(x - f * 7, y + 5, 6, 12, INK)
    oval(x - f * 7, y + 5, 5, 11, hair)
  }
  if (style === 'hood') {
    oval(x, y, 13, 13, INK)
    oval(x, y, 12, 12, 'eef5f8')
    oval(x - f * 3, y + 2, 9, 9, 'c5d8e4')
    oval(x + f * 4, y + 1, 8, 8, INK)
    oval(x + f * 4, y + 1, 7, 7, skin)
    rect(x + (f > 0 ? 1 : -12), y - 9, 12, 4, hair)
  } else {
    oval(x, y, 12, 11, INK)
    oval(x + f * 2, y + 2, 10, 9, INK)
    oval(x + f * 2, y + 2, 9, 8, skin)
    oval(x + f * 5, y, 5, 3, lit)
    rect(x + (f > 0 ? 11 : -13), y + 3, 3, 3, skin)
    if (style === 'turban') {
      oval(x, y - 6, 12, 8, INK)
      oval(x, y - 6, 11, 7, o.wrap)
      line(x - 9, y - 5, x + 8, y - 10, blend(o.wrap, 'ffffff', 0.4))
      line(x - 9, y - 2, x + 9, y - 7, blend(o.wrap, INK, 0.35))
      rect(x - 3 + f * 5, y + 8, 7, 3, hair)
    } else {
      oval(x - f * 2, y - 7, 10, 6, hair)
      rect(x - f * 7 - 4, y - 4, 8, 8, hair)
      if (style === 'messy') {
        poly([[x - 11, y - 4], [x - 14, y - 12], [x - 6, y - 10], [x - 5, y - 17], [x, y - 12], [x + 6, y - 17], [x + 6, y - 11], [x + 13, y - 11], [x + 9, y - 5]], hair)
        line(x - 7, y - 9, x + 2, y - 10, '35405a')
      }
      if (style === 'curly')
        for (let i = 0; i < 8; i++)
          oval(x - 9 + i * 2.6, y - 8 - (i % 2) * 3, 4, 4, i % 3 ? hair : blend(hair, '7b6a72', 0.4))
      if (style === 'long') rect(x + f * 3 - 4, y - 8, 9, 3, hair)
    }
    rect(x - f * 3 - 1, y + 2, 4, 5, shade)
    rect(x - f * 3, y + 3, 2, 3, skin)
  }
  const e = x + f * 7
  rect(e - 1, y + (blink ? 2 : 0), 2, blink ? 1 : 4, INK)
  if (o.happy) {
    rect(e - 3, y + 6, 5, 3, INK)
    rect(e - 2, y + 6, 3, 1, CREAM)
  } else rect(e - 2, y + 7, 4, 1, shade)
}
// Side view. x, y is the ground under the hips. Hands are offsets from the
// shoulder and feet are offsets from the ground, both mirrored by f.
export function person(x, y, o, t = 0) {
  const f = o.f ?? 1,
    lean = (o.lean ?? 0) * f,
    hy = y - 28 + (o.bob ?? 0),
    sx = x + lean,
    sy = hy - 21,
    [fa, fb] = o.feet ?? [[-5, 0], [6, 0]],
    [ha, hb] = o.hands ?? [[3, 21], [-1, 22]]
  const leg = ([fx, fy], far) => {
    const ax = x + fx * f,
      ay = y - 3 + fy
    const j = joint(x, hy, ax, ay, 14, 14, -f)
    const c = far ? blend(o.legs, INK, 0.35) : o.legs
    limb([x, hy, ...j], 7, c)
    if (o.socks) thick(j[0], j[1], mix(j[0], j[2], 0.35), mix(j[1], j[3], 0.35), 6, far ? blend(o.skin, INK, 0.3) : o.skin)
    if (o.socks) limb([mix(j[0], j[2], 0.35), mix(j[1], j[3], 0.35), j[2], j[3]], 5, o.socks)
    rect(j[2] - 4 + (f > 0 ? 0 : -4), j[3] - 1, 12, 6, INK)
    rect(j[2] - 3 + (f > 0 ? 0 : -4), j[3], 10, 3, o.shoes)
  }
  const arm = ([hx, hyy], far) => {
    const j = joint(sx, sy + 4, sx + hx * f, sy + 4 + hyy, 12, 12, f * (o.elbow ?? 1))
    const c = far ? o.dark : o.sleeve ?? o.top
    limb([sx, sy + 4, ...j], 6, c, 4, o.glove ?? o.skin)
    if (o.short) limb([mix(j[0], j[2], 0.1), mix(j[1], j[3], 0.1), j[2], j[3]], 4, o.skin, 3, o.skin)
  }
  if (!o.air) oval(x, y + 2, 17, 2, '0b162855')
  arm(ha, true)
  leg(fa, true)
  leg(fb, false)
  // torso
  poly([[sx - 9, sy - 1], [sx + 9, sy - 1], [x + 11, hy + 5], [x - 11, hy + 5]], INK)
  poly([[sx - 8, sy], [sx + 8, sy], [x + 9, hy + 3], [x - 9, hy + 3]], o.top)
  poly([[sx - f * 8, sy], [sx - f * 5, sy], [x - f * 5, hy + 3], [x - f * 9, hy + 3]], o.dark)
  poly([[sx + f * 6, sy + 1], [sx + f * 8, sy + 1], [x + f * 9, hy + 2], [x + f * 7, hy + 2]], o.lit)
  rect(x - 9, hy + 1, 19, 2, o.dark)
  if (o.stripe) rect(mix(sx, x, 0.35) - 8, sy + 8, 17, 3, o.stripe)
  if (o.number) text(o.number, mix(sx, x, 0.4) - 3 - f, sy + 7, o.ink ?? CREAM)
  rect(sx - 3 + f, sy - 5, 6, 6, blend(o.skin, '7a2f2a', 0.35))
  if (o.hood) {
    oval(sx - f * 6, sy, 8, 5, INK)
    oval(sx - f * 6, sy, 7, 4, o.dark)
    oval(sx - f * 5, sy - 1, 5, 3, o.top)
  }
  headSide(sx + f * 2, sy - 14 + (o.nod ?? 0), f, o, t)
  arm(hb, false)
}
export const run = (phase, o = {}) => {
  const s = Math.sin(phase),
    c = Math.cos(phase)
  return {
    feet: [
      [-s * 15 - 2, -Math.max(0, -c) * 11],
      [s * 15 - 2, -Math.max(0, c) * 11],
    ],
    hands: [
      [s * 13 + 4, 10],
      [-s * 13 + 4, 10],
    ],
    elbow: 1, lean: 5, bob: -Math.abs(s) * 2,
    ...o,
  }
}
// Front view, for the team photo
export function portrait(x, y, o, t = 0) {
  const bob = Math.round(Math.sin(t * 3 + (o.id ?? 0)) * 0.8)
  for (const s of [-1, 1]) {
    rect(x + s * 6 - 4, y - 26, 8, 24, INK)
    rect(x + s * 6 - 3, y - 26, 6, 10, o.legs)
    rect(x + s * 6 - 3, y - 16, 6, 6, o.skin)
    rect(x + s * 6 - 3, y - 11, 6, 8, o.socks)
    rect(x + s * 7 - 5, y - 4, 10, 5, INK)
    rect(x + s * 7 - 4, y - 3, 8, 3, o.shoes)
  }
  y += bob
  poly([[x - 13, y - 50], [x + 13, y - 50], [x + 11, y - 22], [x - 11, y - 22]], INK)
  poly([[x - 12, y - 49], [x + 12, y - 49], [x + 10, y - 23], [x - 10, y - 23]], o.top)
  rect(x + 6, y - 48, 4, 24, o.dark)
  rect(x - 10, y - 48, 2, 24, o.lit)
  for (const s of [-1, 1]) {
    const up = o.cheer?.[s < 0 ? 0 : 1]
    limb(up ? [x + s * 12, y - 45, x + s * 19, y - 55, x + s * 17, y - 69] : [x + s * 12, y - 45, x + s * 19, y - 42, x + s * 24, y - 47], 5, o.top, 3, o.skin)
  }
  rect(x - 3, y - 54, 7, 6, blend(o.skin, '7a2f2a', 0.35))
  const Y = y - 63
  if (o.style === 'long') {
    oval(x, Y + 6, 13, 13, INK)
    oval(x, Y + 6, 12, 12, o.hair)
  }
  oval(x, Y, 13, 12, INK)
  oval(x, Y + 2, 10, 9, o.skin)
  oval(x - 3, Y, 5, 3, blend(o.skin, 'ffe5b6', 0.35))
  if (o.style === 'turban') {
    oval(x, Y - 7, 13, 8, INK)
    oval(x, Y - 7, 12, 7, o.wrap)
    line(x - 9, Y - 3, x + 3, Y - 12, blend(o.wrap, 'ffffff', 0.4))
    line(x + 9, Y - 3, x - 2, Y - 12, blend(o.wrap, INK, 0.35))
    oval(x, Y + 9, 6, 3, o.hair)
  } else {
    oval(x, Y - 7, 12, 6, o.hair)
    rect(x - 12, Y - 7, 3, 8, o.hair)
    rect(x + 10, Y - 7, 3, 8, o.hair)
    if (o.style === 'messy')
      poly([[x - 12, Y - 4], [x - 15, Y - 12], [x - 7, Y - 11], [x - 6, Y - 17], [x, Y - 12], [x + 7, Y - 17], [x + 7, Y - 11], [x + 14, Y - 11], [x + 11, Y - 3], [x + 3, Y - 6]], o.hair)
    if (o.style === 'curly')
      for (let i = 0; i < 9; i++) oval(x - 11 + i * 2.7, Y - 9 - (i % 2) * 3, 4, 4, o.hair)
  }
  for (const s of [-1, 1]) rect(x + s * 4 - 1, Y, 2, 4, INK)
  rect(x - 4, Y + 6, 8, 3, INK)
  rect(x - 3, Y + 6, 6, 1, CREAM)
}

// ---------------------------------------------------------------- props
const root = new URL('../scenery/quay/', import.meta.url).pathname
export const art = {}
for (const name of ['sky', 'grass', 'boats', 'town', 'clouds', 'ray'])
  art[name] = await loadImage(root + name + '.png')
// Ray and the cat share one sprite; take either
export const rayBack = (x, y) => g.drawImage(art.ray, 0, 0, 45, 52, Math.round(x), Math.round(y), 45, 52)
export const catBack = (x, y) => g.drawImage(art.ray, 45, 30, 20, 24, Math.round(x), Math.round(y), 20, 24)

export function parcel(x, y, i, w = 26 + Math.floor(hash(i) * 10), h = 18 + Math.floor(hash(i + 3) * 9)) {
  x = Math.round(x - w / 2)
  y = Math.round(y - h)
  const c = pick(['d99a66', 'e0ab72', 'c98a58'], i)
  rect(x - 1, y - 1, w + 2, h + 1, INK)
  rect(x, y, w, h, c)
  rect(x, y, w, 3, blend(c, 'fff1ca', 0.55))
  rect(x + w - 4, y + 3, 4, h - 3, blend(c, '7a2f2a', 0.4))
  rect(x + w * 0.4, y, 5, h, pick(['ff6024', 'fff1ca', '66bef6'], i + 9))
  rect(x + 3, y + h - 9, 8, 6, CREAM)
  rect(x + 4, y + h - 7, 5, 1, INK)
  rect(x + 4, y + h - 5, 3, 1, '7b8797')
  return h
}
export function belt(x1, x2, travel) {
  const w = x2 - x1
  rect(x1, 280, w, 12, '2a3b57')
  rect(x1, 280, w, 1, '6f86a2')
  for (let a = Math.floor(x1 / 16) * 16 + (((travel % 16) + 16) % 16); a < x2; a += 16)
    if (a >= x1) {
      rect(a, 281, 2, 11, '1a2942')
      rect(a + 2, 281, 1, 11, '465b7b')
    }
  rect(x1, 292, w, 14, '0b1628')
  for (let a = Math.ceil(x1 / 24) * 24 + 6; a < x2; a += 24) {
    oval(a, 299, 4, 4, '7890ac')
    rect(a + Math.cos(travel / 5) * 2, 299 + Math.sin(travel / 5) * 2, 2, 2, INK)
  }
  rect(x1, 306, w, 3, 'd35a31')
  rect(x1, 306, w, 1, 'ffab6b')
  rect(x1, 309, w, 60, '13233f')
}
export function rocket(x, y, s, fire, t) {
  const p = (pts, c) => poly(pts.map(([a, b]) => [x + a * s, y + b * s]), c)
  if (fire)
    for (let i = 0; i < 3; i++) {
      const l = (15 + hash(Math.floor(t * 24) + i) * 12) * fire * (1 - i * 0.28)
      p([[-5 + i * 1.6, 0], [5 - i * 1.6, 0], [0, l]], ['ff6024', 'ffb345', 'fff6dc'][i])
    }
  p([[-7, -8], [-13, 3], [-6, 0]], INK)
  p([[7, -8], [13, 3], [6, 0]], INK)
  p([[-7, -7], [-11, 1], [-6, -1]], 'e74b19')
  p([[7, -7], [11, 1], [6, -1]], 'b9442b')
  p([[-8, 1], [-9, -18], [0, -36], [9, -18], [8, 1]], INK)
  p([[-6, -1], [-7, -18], [0, -32], [7, -18], [6, -1]], CREAM)
  p([[2, -1], [3, -28], [7, -18], [6, -1]], 'd3dce6')
  p([[-6, -21], [0, -32], [6, -21]], ORANGE)
  oval(x, y - 14 * s, 4 * s, 4 * s, INK)
  oval(x, y - 14 * s, 2.6 * s, 2.6 * s, '88dcff')
}
export function envelope(x, y, w, h, a) {
  const at = (u, v) => [x + u * w * Math.cos(a) - v * h * Math.sin(a), y + u * w * Math.sin(a) + v * h * Math.cos(a)]
  const q = (c, ...p) => poly(p.map(([u, v]) => at(u, v)), c)
  q(INK, [-0.56, -0.58], [0.56, -0.58], [0.56, 0.58], [-0.56, 0.58])
  q('ffb345', [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5])
  q('f0962f', [-0.5, 0.5], [0, 0], [0.5, 0.5])
  q('b9642b', [-0.5, -0.5], [0.5, -0.5], [0, 0.26])
  q('ffdc81', [-0.5, -0.5], [0.5, -0.5], [0, 0.14])
  q(ORANGE, [-0.07, -0.02], [0.07, -0.02], [0.07, 0.2], [-0.07, 0.2])
}
export function ball(x, y, r, spin) {
  oval(x, y, r + 1, r + 1, INK)
  oval(x, y, r, r, CREAM)
  if (r < 3) return
  oval(x + r * 0.2, y + r * 0.25, r * 0.75, r * 0.7, 'e2e0dc')
  oval(x - r * 0.15, y - r * 0.15, r * 0.72, r * 0.72, CREAM)
  for (let i = 0; i < 5; i++) {
    const a = spin + (i * Math.PI * 2) / 5
    oval(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.2, r * 0.2, INK)
  }
  oval(x, y, r * 0.32, r * 0.32, INK)
}
export const tick = (x, y, c, s = 1) => {
  line(x, y + 3 * s, x + 2 * s, y + 5 * s, c, 2 * s)
  line(x + 2 * s, y + 5 * s, x + 7 * s, y, c, 2 * s)
}
export const cross = (x, y, c, s = 1) => {
  line(x, y, x + 6 * s, y + 6 * s, c, 2 * s)
  line(x + 6 * s, y, x, y + 6 * s, c, 2 * s)
}
