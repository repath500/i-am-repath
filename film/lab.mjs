// Scene: models nobody has seen yet, on a night test bench. No chamber carries a
// company's name, and every one fails something before it passes.
import {
  H, INK, CREAM, ORANGE, g, clamp, mix, ease, step, hash, pick, rect, oval, poly, line, blend, text, centred, layer, shoot, vignette, track, person, tick, cross, rocket, RAY, run,
} from './pixel.mjs'
import { T, TESTS } from './timeline.mjs'

const END = 1160,
  FLOOR = 268
const CH = [
  { x: 292, c: '66d9f6', d: '2a7fb0' },
  { x: 424, c: 'ffb345', d: 'c2551f' },
  { x: 556, c: 'c39bff', d: '6a48b8' },
]
const PAD = 962
export const TILT = [T.launch + 0.55, T.launch + 1.2] // the camera follows the rocket out
export const LIFTOFF = { x: 640 + (PAD - 862) * 2.48, y: 360 + (252 - 0.55 ** 2 * 420 - 194) * 2.48 }
function lab() {
  for (let y = 0; y < FLOOR; y++) rect(0, y, END, 1, blend('101a3a', '2a3566', y / FLOOR))
  // racks
  for (let x = 0; x < END; x += 58) {
    rect(x + 2, 40, 52, 216, '0d1630')
    rect(x + 4, 42, 48, 212, '1a2750')
    for (let k = 0; k < 13; k++) {
      rect(x + 7, 46 + k * 16, 42, 12, '101a3a')
      rect(x + 7, 46 + k * 16, 42, 1, '34487c')
      for (let j = 0; j < 5; j++) rect(x + 10 + j * 5, 51 + k * 16, 3, 2, '253566')
    }
  }
  rect(0, 0, END, 30, '0b1228')
  rect(0, 30, END, 2, '3b4f86')
  for (let x = 20; x < END; x += 130) {
    rect(x, 10, 84, 9, '1f2d58')
    rect(x, 18, 84, 2, '7fb8ff')
    for (let i = 0; i < 4; i++) poly([[x + i * 4, 20], [x + 84 - i * 4, 20], [x + 112 - i * 9, 150], [x - 28 + i * 9, 150]], '7fb8ff07')
  }
  // floor
  rect(0, FLOOR - 8, END, 100, '18224a')
  rect(0, FLOOR - 8, END, 2, '5a74b8')
  for (let i = 0; i < 26; i++) line(i * 52 - 60, FLOOR + 92, 180 + i * 34, FLOOR - 6, '22305f')
  for (const y of [274, 288, 310]) rect(0, y, END, 1, '22305f')
  // chamber plinths and rigs
  for (const [i, { x, c, d }] of CH.entries()) {
    rect(x - 50, 238, 100, 32, INK)
    rect(x - 48, 240, 96, 28, '3a4c7c')
    rect(x - 48, 240, 96, 2, '8fa6d8')
    rect(x - 40, 247, 26, 14, INK)
    centred('0' + (i + 1), x - 26, 251, c)
    for (let k = 0; k < 7; k++) rect(x - 4 + k * 6, 248, 3, 12, '1c2850')
    rect(x - 46, 70, 92, 14, INK)
    rect(x - 44, 72, 88, 10, '3a4c7c')
    rect(x - 44, 72, 88, 1, '8fa6d8')
    line(x, 70, x + 14, 32, INK, 5)
    line(x + 1, 70, x + 15, 32, d, 3)
    for (let k = 0; k < 6; k++) oval(x, 262, 62 - k * 9, 8 - k, c + '0c')
  }
  // founders' bench
  rect(700, 214, 206, 8, INK)
  rect(701, 215, 204, 6, 'd17a50')
  rect(701, 215, 204, 1, 'ffc588')
  for (const x of [712, 886]) {
    rect(x, 222, 10, 46, INK)
    rect(x + 1, 222, 7, 45, 'a95c43')
  }
  // launch pad
  rect(PAD - 38, 254, 76, 16, INK)
  rect(PAD - 36, 256, 72, 12, '52677f')
  rect(PAD - 36, 256, 72, 1, 'c5d3df')
  for (let i = 0; i < 6; i++) poly([[PAD - 36 + i * 12, 268], [PAD - 30 + i * 12, 262], [PAD - 24 + i * 12, 262], [PAD - 30 + i * 12, 268]], 'ffb345')
  rect(PAD + 32, 120, 7, 136, INK)
  for (let y = 122; y < 252; y += 12) line(PAD + 33, y, PAD + 37, y + 10, 'e74b19', 2)
  poly([[PAD - 60, 0], [PAD + 60, 0], [PAD + 50, 32], [PAD - 50, 32]], '3a4c7c')
}

// three invented minds: a lattice, a ring, a bloom
function mind(i, t, kick, fail, awake) {
  const { x, c, d } = CH[i],
    y = 160,
    s = 1 + kick * 0.45,
    j = fail > 0 ? (hash(Math.floor(t * 30)) - 0.5) * 16 * fail : 0
  const hue = (k) => (fail > 0.05 ? blend(k, 'ff5a3c', fail) : k)
  for (let k = 0; k < 6; k++) oval(x, y, 40 - k * 5, 52 - k * 7, hue(c) + (awake > 0.5 ? '12' : '06'))
  const pts = []
  if (i === 0) {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) {
      const r = t * 0.9 + kick,
        X = a * Math.cos(r) - e * Math.sin(r),
        Z = a * Math.sin(r) + e * Math.cos(r),
        Y = b * Math.cos(0.5) - Z * Math.sin(0.5)
      pts.push([x + X * 17 * s * (1 + 0.08 * Math.sin(t * 3)) + j * hash(pts.length), y + Y * 17 * s + j * hash(pts.length + 9), a, b, e, Z])
    }
    for (const p of pts) for (const q of pts)
      if (p !== q && Math.abs(p[2] - q[2]) + Math.abs(p[3] - q[3]) + Math.abs(p[4] - q[4]) === 1 && p[2] + p[3] + p[4] < q[2] + q[3] + q[4]) line(p[0], p[1], q[0], q[1], hue(d))
    for (const p of pts.sort((a, b) => b[5] - a[5])) {
      const w = p[5] < 0 ? 5 : 3
      rect(p[0] - w / 2, p[1] - w / 2, w, w, hue(p[5] < 0 ? 'e6fbff' : c))
    }
  } else if (i === 1) {
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * Math.PI * 2,
        w = Math.sin(a * 3 + t * 3) * 5,
        r = (25 + w) * s,
        tilt = 0.45 + 0.35 * Math.sin(t * 0.8)
      const px = x + Math.cos(a + t) * r + j * hash(k),
        py = y + Math.sin(a + t) * r * tilt + Math.cos(a * 2 + t * 2) * 9 + j * hash(k + 4)
      rect(px - 2, py - 2, 4, 4, hue(Math.sin(a + t) > 0 ? 'ffe9a8' : d))
    }
    oval(x, y, 7 + 2 * Math.sin(t * 4), 7 + 2 * Math.sin(t * 4), hue(c))
    oval(x - 1, y - 1, 4, 4, 'fff6dc')
  } else
    for (let ring = 3; ring > 0; ring--)
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + t * (ring % 2 ? 0.7 : -0.5),
          r = ring * 9 * s * (1 + 0.15 * Math.sin(t * 2.4 + ring))
        const px = x + Math.cos(a) * r + j * hash(k + ring),
          py = y + Math.sin(a) * r + j * hash(k * 3)
        oval(px, py, 6, 6, hue(d))
        oval(px, py, 5, 5, hue([null, 'f7e9ff', c, '9a6ff0'][ring]))
      }
  if (fail > 0.25) for (let k = 0; k < 16; k++) rect(x - 36 + hash(k + Math.floor(t * 20)) * 70, 90 + hash(k * 3 + Math.floor(t * 20)) * 140, 4 + hash(k) * 16, 2, pick([c, 'ff5a3c', CREAM], k))
}
function chamber(i, t) {
  const l = t - T.lab,
    { x, c } = CH[i],
    mine = TESTS.filter(([at, ch]) => ch === i && t > at + 0.28)
  const last = mine.at(-1),
    since = last ? t - last[0] - 0.28 : 9,
    kick = Math.exp(-since * 6),
    fail = last && !last[2] ? clamp(1.1 - since * 1.4) : 0
  const fall = clamp((l - 0.75 - i * 0.22) / 0.6)
  rect(x - 42, 84, 84, 154, '0d1838')
  mind(i, t, kick, fail, fall)
  // glass
  rect(x - 44, 84, 2, 154, 'bfe4ff')
  rect(x + 42, 84, 2, 154, '6f8fc4')
  rect(x - 38, 88, 4, 144, 'ffffff30')
  rect(x - 31, 88, 1, 144, 'ffffff24')
  rect(x + 34, 88, 3, 144, 'ffffff14')
  // score lamps
  rect(x - 34, 44, 68, 21, INK)
  rect(x - 33, 45, 66, 19, '1a2750')
  for (let k = 0; k < 3; k++) {
    const m = mine[k]
    rect(x - 29 + k * 21, 48, 16, 13, m ? (m[2] ? '1f6a4c' : '8a2a1c') : '0d1630')
    if (m) (m[2] ? tick : cross)(x - 25 + k * 21, 51, m[2] ? '8df4bf' : 'ffb8a4')
  }
  // dust sheet
  if (fall < 1) {
    const y = fall * fall * 210,
      sway = Math.sin(fall * 9) * 7
    const top = 66 + y,
      foot = Math.min(266, 246 + y)
    if (top < foot - 4) {
      poly([[x - 50, top], [x + 50, top], [x + 58 + sway, foot], [x - 58 + sway, foot]], INK)
      poly([[x - 48, top + 2], [x + 48, top + 2], [x + 55 + sway, foot - 2], [x - 55 + sway, foot - 2]], 'cfd9ec')
      for (let k = 0; k < 7; k++) poly([[x - 40 + k * 14, top + 4], [x - 36 + k * 14, top + 4], [x - 44 + k * 16 + sway, foot - 2], [x - 50 + k * 16 + sway, foot - 2]], k % 2 ? '9fb0d2' : 'eef3fb')
    }
  }
  return since < 0.5 ? c : null
}
const GLYPHS = ['?', '{}', '+', '()', '?!', '=', '//', '>', 'A?']
function gadgets(t) {
  const a = t - T.walk
  // a wind-up robot
  const hop = clamp((a - 1.25) / 0.9),
    y = 214 - Math.abs(Math.sin(hop * Math.PI * 3)) * 12 * (hop < 1 ? 1 : 0),
    x = 736 + hop * 20
  rect(x - 10, y - 6, 5, 6, 'c5d3df')
  rect(x + 5, y - 6, 5, 6, 'c5d3df')
  rect(x - 14, y - 30, 28, 25, INK)
  rect(x - 13, y - 29, 26, 23, hop > 0 ? '8df4bf' : '6f86a2')
  rect(x - 13, y - 29, 26, 3, 'eef5f8')
  rect(x - 9, y - 23, 18, 9, INK)
  rect(x - 6, y - 21, 3, 4, hop > 0 ? 'ffd047' : '52677f')
  rect(x + 3, y - 21, 3, 4, hop > 0 ? 'ffd047' : '52677f')
  rect(x - 1, y - 37, 2, 7, INK)
  oval(x, y - 38, 2, 2, ORANGE)
  // an app on a stand
  const on = a > 1.85
  rect(784, 172, 40, 40, INK)
  rect(786, 174, 36, 34, on ? 'fff7e2' : '1a2750')
  rect(794, 209, 20, 5, 'c5d3df')
  if (on) {
    rect(786, 174, 36, 7, ORANGE)
    const k = clamp((a - 1.85) / 0.6)
    for (let i = 0; i < 3; i++) rect(790, 185 + i * 6, 26 * clamp(k * 3 - i) * (1 - i * 0.2), 3, ['3f8bb9', '5cbc64', 'ffb345'][i])
    if (k === 1) tick(812, 199, '3a9a62')
  }
  // the big red button
  const press = a > 2.5
  rect(870, 206, 26, 9, INK)
  rect(871, 207, 24, 7, 'ffb345')
  rect(875, press ? 204 : 200, 16, press ? 3 : 7, INK)
  rect(876, press ? 204 : 201, 14, press ? 2 : 5, 'e74b19')
  // tag
  line(PAD - 48, 214, PAD - 48, 254, INK, 3)
  rect(PAD - 68, 196, 42, 20, INK)
  rect(PAD - 67, 197, 40, 18, CREAM)
  centred('BETA', PAD - 47, 203, ORANGE)
}
let still
export function labScene(ctx, t) {
  still ??= layer(END, H, lab)
  const l = t - T.lab
  const walk = ease(step(t, T.walk - 0.1, T.walk + 1.15)),
    x = track(t, [[T.lab, 330], [T.walk - 0.3, 356], [T.walk + 1.2, 838], [T.launch, 862]]),
    zoom = track(t, [[T.lab, 1.0], [T.lab + 1.8, 1.08], [T.walk - 0.3, 1.2], [T.walk + 1.2, 1.32], [T.launch, 1.24]]),
    y = track(t, [[T.lab, 180], [T.walk - 0.3, 170], [T.walk + 1.2, 192]])
  const rumble = clamp((t - T.launch + 0.5) * 2) * 2
  shoot(ctx, { x: x + (hash(Math.floor(t * 30)) - 0.5) * rumble, y: clamp(y, 180 / zoom, 360 - 180 / zoom) + (hash(Math.floor(t * 30) + 7) - 0.5) * rumble, zoom }, () => {
    g.drawImage(still, 0, 0)
    for (let i = 0; i < 120; i++) if (hash(i * 5 + Math.floor(t * 5 + hash(i) * 9)) > 0.45) rect(10 + Math.floor(hash(i) * 19) * 58 + Math.floor(hash(i + 40) * 5) * 5, 51 + Math.floor(hash(i + 80) * 13) * 16, 3, 2, pick(['66d9f6', '8df4bf', 'ffb345'], i))
    CH.forEach((c, i) => chamber(i, t))
    // hazard tape
    rect(204, 268, 440, 11, INK)
    rect(204, 269, 440, 9, 'ffd047')
    for (let i = 0; i < 4; i++) text('PRE-RELEASE', 214 + i * 108, 270, INK)
    for (let i = 0; i < 4; i++) poly([[288 + i * 108, 278], [294 + i * 108, 269], [304 + i * 108, 269], [298 + i * 108, 278]], INK)
    // console
    rect(196, 214, 24, 50, INK)
    rect(198, 216, 20, 46, '3a4c7c')
    poly([[184, 212], [216, 204], [228, 211], [228, 218], [184, 218]], INK)
    poly([[187, 212], [215, 206], [225, 212], [225, 215], [187, 215]], '8fa6d8')
    // test cards in flight
    TESTS.forEach(([at, i], n) => {
      const k = (t - at) / 0.28
      if (k < 0 || k >= 1) return
      const cx = mix(214, CH[i].x - 10, k),
        cy = mix(200, 160, k) - Math.sin(k * Math.PI) * 46
      rect(cx - 11, cy - 9, 23, 18, INK)
      rect(cx - 10, cy - 8, 21, 16, CREAM)
      centred(GLYPHS[n], cx + 1, cy - 3, ORANGE)
    })
    gadgets(t)
    // the rocket waits, shakes and leaves
    const up = Math.max(0, t - T.launch)
    if (t < TILT[0]) {
      const ry = 252 - up * up * 420
      rocket(PAD + (hash(Math.floor(t * 40)) - 0.5) * rumble, ry, 2.2, clamp((t - T.launch + 0.5) * 2.4), t)
    }
    if (t > T.launch - 0.45)
      for (let i = 0; i < 34; i++) {
        const age = (t - T.launch + 0.45 - hash(i) * 0.7) * 1.3
        if (age < 0) continue
        const s = i % 2 ? 1 : -1
        oval(PAD + s * age * (30 + hash(i + 3) * 110), 262 - age * hash(i + 8) * 34, 5 + age * 13, 4 + age * 9, pick(['f3f0ee', 'dfe4f2', 'ffd9a8'], i))
      }
    // Ray
    const a = t - T.walk
    const toss = TESTS.some(([at]) => t > at - 0.1 && t < at + 0.08),
      failing = TESTS.some(([at, , ok]) => !ok && t > at + 0.28 && t < at + 0.7)
    const moving = walk > 0.01 && walk < 0.99
    const rx = mix(170, 850, walk) - (a > 1.15 ? mix(150, 0, ease(step(a, 1.4, 2.3))) : 150 * walk)
    if (moving || (a > 1.4 && a < 2.3)) person(rx, FLOOR - 2, { ...RAY, ...run(t * (moving ? 17 : 11), moving ? {} : { lean: 2 }) }, t)
    else
      person(rx, FLOOR - 2, {
        ...RAY,
        lean: failing ? 4 : 1,
        nod: failing ? -2 : 0,
        happy: l > 4.6,
        hands: a > 2.36 ? [[14, 6], [a < 2.75 ? 20 : 8, a < 2.75 ? -2 : -20]] : a > 1.1 ? [[12, 8], [18, -2]] : toss ? [[14, 6], [21, -9]] : [[14, 8], [19, 4]],
      }, t)
  })
  vignette(ctx, 0.55)
}
