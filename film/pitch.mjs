// Scene: football in Waterford. No club name, no crest: just the people.
import { createCanvas } from '@napi-rs/canvas'
import {
  W, H, INK, CREAM, ORANGE, g, clamp, mix, ease, step, hash, pick, rect, oval, poly, line, blend, centred, layer, shoot, vignette, track, person, portrait, run, ball, art, catBack, RAY,
} from './pixel.mjs'
import { T, KICKS, GOAL } from './timeline.mjs'

const END = 1240,
  P = T.pitch,
  GX = 1090 // goal line
const KIT = { top: 'fff1ca', lit: 'ffffff', dark: 'd3ac96', short: true, legs: '24365c', socks: ORANGE, shoes: INK, stripe: ORANGE }
const TEAM = [
  { ...KIT, skin: 'a8663a', hair: '1b1620', style: 'short', number: '4', id: 1 },
  { ...KIT, skin: 'c98550', hair: '2a1c22', style: 'long', number: '7', id: 2 },
  { ...KIT, skin: '8f5530', hair: '16121c', style: 'turban', wrap: '3f8bb9', number: '8', id: 3 },
  { ...RAY, ...KIT, number: '10', id: 5 },
  { ...KIT, skin: 'b5713f', hair: '1b1620', style: 'curly', number: '6', id: 6 },
  { ...KIT, skin: 'd99a63', hair: '231821', style: 'short', number: '3', id: 7 },
  { ...KIT, skin: '9a5c34', hair: '16121c', style: 'curly', number: '5', id: 8 },
].map((p) => ({ ...p, stripe: undefined, ink: ORANGE, hood: false, sleeve: undefined }))

function ground() {
  for (let y = 0; y < 200; y++) rect(0, y, END, 1, y < 110 ? blend('5a8fd6', 'f7b59a', y / 110) : blend('f7b59a', 'ffe3a0', (y - 110) / 90))
  for (let i = 9; i > 0; i--) oval(880, 128, 16 + i * 9, 16 + i * 9, 'fff0b314')
  oval(880, 128, 17, 17, 'fff6d6')
  g.globalAlpha = 0.75
  g.drawImage(art.clouds, 0, -20, 640, 360)
  g.save()
  g.scale(-1, 1)
  g.drawImage(art.clouds, -1280, -20, 640, 360)
  g.restore()
  g.globalAlpha = 1
  for (let y = 100; y < 200; y++) rect(0, y, END, 1, 'ffc98a' + '14')
  // hills, then the town on the river side
  for (let x = 0; x < END; x++) {
    const h = 158 + 9 * Math.sin(x / 90) + 5 * Math.sin(x / 33)
    rect(x, h, 1, 60, 'b58aa0')
    rect(x, h + 12 + 4 * Math.sin(x / 40), 1, 60, '8a7a98')
  }
  g.drawImage(art.town, 100, 140, 390, 131, 20, 92, 390, 131)
  g.drawImage(art.town, 196, 180, 294, 91, 420, 132, 294, 91)
  g.drawImage(art.town, 196, 180, 444, 91, 740, 132, 444, 91)
  // trees along the far touchline
  for (let i = 0; i < 90; i++) {
    const x = i * 14.5 + hash(i) * 8,
      r = 11 + hash(i + 9) * 8
    oval(x, 206 - r * 0.6, r, r, '1f5145')
    oval(x - 2, 203 - r * 0.6, r * 0.75, r * 0.7, '2f7452')
    oval(x - 4, 200 - r * 0.7, r * 0.4, r * 0.34, '6aa04c')
  }
  // grass
  for (let y = 206; y < H; y++) rect(0, y, END, 1, blend('7fae48', '2c6b4a', (y - 206) / 150))
  for (let i = 0; i < 16; i++) poly([[i * 90 - 60, H], [i * 90 - 10, H], [i * 78 + 58, 206], [i * 78 + 20, 206]], 'e8f08a1c')
  for (let i = 0; i < 2600; i++) {
    const x = hash(i) * END,
      y = 208 + hash(i + 5000) * 150
    line(x, y, x + 1, y - 1 - hash(i + 9) * 3, pick(['4d9048', '3a7f4c', '9cc054', '27614b'], i))
  }
  rect(0, 226, END, 2, 'fffaf0cc')
  rect(0, 300, END, 3, 'fffaf0dd')
  line(610, 226, 580, 300, 'fffaf0cc', 3)
  for (let a = 0; a < 6.283; a += 0.02) rect(596 + Math.cos(a) * 82, 262 + Math.sin(a) * 25, 3, 2, 'fffaf0bb')
  // floodlights
  for (const x of [330, 760, 1180]) {
    rect(x, 74, 4, 134, INK)
    rect(x + 1, 74, 1, 134, '7890ac')
    rect(x - 17, 62, 38, 16, INK)
    for (let i = 0; i < 6; i++) rect(x - 15 + (i % 3) * 12, 64 + (i > 2) * 7, 10, 5, 'fff6d6')
  }
}
const FANS = Array.from({ length: 34 }, (_, i) => ({
  x: 60 + i * 33 + hash(i) * 14,
  skin: pick(['a8663a', 'c98550', '8f5530', 'd99a63', 'e8b48a'], i * 3),
  hair: pick(['1b1620', '2a1c22', '3b2a28'], i),
  top: pick(['3f8bb9', 'ff641e', 'ffd047', '8a5a9c', '2f9a94', 'e74b19', CREAM], i * 7),
}))
function crowd(t) {
  const party = t > GOAL
  FANS.forEach((f, i) => {
    const y = 219 - (party ? Math.abs(Math.sin(t * 9 + i)) * 8 : Math.abs(Math.sin(t * 3 + i)) * 1.5)
    rect(f.x - 5, y - 15, 11, 16, INK)
    rect(f.x - 4, y - 14, 9, 14, f.top)
    if (party || hash(i + Math.floor(t * 2)) > 0.8) {
      line(f.x - 5, y - 13, f.x - 9, y - 24, f.top, 3)
      line(f.x + 5, y - 13, f.x + 8, y - 24, f.top, 3)
    }
    oval(f.x, y - 20, 6, 6, INK)
    oval(f.x, y - 19, 4, 4, f.skin)
    rect(f.x - 5, y - 25, 10, 4, f.hair)
  })
}
function goal(t) {
  const age = t - GOAL,
    b = age > 0 ? Math.exp(-age * 2.2) * Math.cos(age * 9) * 24 : 0
  const post = (x, y) => (rect(x - 2, y - 76, 5, 76, INK), rect(x - 1, y - 76, 3, 76, 'ffffff'))
  // net, seen three-quarters on, stretching where the ball hits
  const node = (u, v) => {
    const k = Math.exp(-((u - 0.55) ** 2 + (v - 0.4) ** 2) * 9)
    return [GX + 8 + u * 62 + k * b, 214 + (1 - u) * 52 - (1 - v) * mix(76, 56, u) + u * 6]
  }
  for (let i = 0; i <= 11; i++) for (let j = 0; j < 9; j++) {
    line(...node(i / 11, j / 9), ...node(i / 11, (j + 1) / 9), 'ffffffaa')
    if (i < 11) line(...node(i / 11, j / 9), ...node((i + 1) / 11, j / 9), 'ffffffaa')
  }
  post(GX + 66, 224)
  post(GX, 282)
  line(GX, 207, GX + 66, 149, INK, 5)
  line(GX, 207, GX + 66, 149, 'ffffff', 3)
}
// where everyone stands when the ball reaches them
const SPOT = [250, 480, 700, 905]
function ballAt(t) {
  if (t < KICKS[0]) {
    const k = step(t, P, KICKS[0])
    return [mix(330, SPOT[0] + 16, k), mix(66, 268, k ** 1.8), mix(1.5, 6, clamp(k * 1.4))]
  }
  for (let i = 0; i < 3; i++)
    if (t < KICKS[i + 1]) {
      const k = step(t, KICKS[i], KICKS[i + 1]),
        d = 1 - (1 - k) ** 1.35
      return [mix(SPOT[i] + 16, SPOT[i + 1] + 14, d), 268 - Math.abs(Math.sin(k * Math.PI * (i === 1 ? 1 : 2))) * (i === 1 ? 96 : 18), 6]
    }
  const k = step(t, KICKS[3], GOAL)
  if (k < 1) return [mix(SPOT[3] + 16, GX + 42, k), 268 - Math.sin(k * 1.9) * 66, 6]
  const a = t - GOAL
  return [GX + 42 + Math.exp(-a * 4) * 12, Math.min(262, 206 + a * a * 190), 6]
}
function scene(t) {
  g.drawImage(still, 0, 0)
  crowd(t)
  const joy = t > GOAL + 0.1
  const [bx, by, br] = ballAt(t)
  goal(t)
  oval(bx, Math.max(272, 0), 8, 2, '0b162866')
  // two in bibs, always a stride late
  const chase = (x, d, id) => {
    const px = mix(clamp(bx - d, 120, 960), 800 - d * 0.6, ease(step(t, GOAL, GOAL + 0.8)))
    person(px, 252, { ...KIT, skin: pick(['c98550', '8f5530'], id), hair: '1b1620', style: id ? 'curly' : 'short', top: '3a7f8a', lit: '7fc8c8', dark: '235560', legs: INK, socks: '3a7f8a', stripe: undefined, id, ...(joy ? { hands: [[8, 16], [9, 15]], lean: 5 } : run(t * 15 + id * 2)) }, t)
  }
  chase(0, 74, 0)
  chase(0, 128, 1)
  SPOT.forEach((sx, i) => {
    const kick = KICKS[i],
      arrive = i ? KICKS[i - 1] : P,
      a = t - kick
    if (joy) {
      const x = mix(sx + (i === 3 ? 30 : 62), 928 + (i - 1.5) * 36, ease(step(t, GOAL, GOAL + 0.7))),
        there = t > GOAL + 0.7
      const j = Math.abs(Math.sin(t * 8 + i * 0.8)) * 17
      person(x, 282 - (there ? j : 0), { ...TEAM[i], happy: true, air: there, ...(there ? { f: i < 2 ? 1 : -1, hands: [[9, -20], [14, -18]], feet: [[-6, j > 6 ? -4 : 0], [6, j > 6 ? -7 : 0]] } : run(t * 17)) }, t)
      return
    }
    const x = a < 0 ? mix(sx - 46, sx, step(t, arrive - 0.15, kick)) : sx + Math.min(a * 70, 62)
    if (Math.abs(a) < 0.16) {
      const s = clamp((a + 0.16) / 0.32)
      person(x, 282, { ...TEAM[i], lean: mix(-3, -6, s), feet: [[-3, 0], [mix(-13, 20, s), mix(-9, -15, s * s)]], hands: [[-13, 6], [13, 4]], bob: -1 }, t)
    } else person(x, 282, { ...TEAM[i], happy: a > 0, ...run((t + i) * (a < 0 ? 14 : 12)) }, t)
  })
  ball(bx, by - br + 6, br, t * 13)
  if (joy)
    for (let i = 0; i < 90; i++) {
      const a = t - GOAL - hash(i) * 0.3
      if (a < 0) continue
      const x = 700 + hash(i + 7) * 420 + Math.sin(a * 5 + i) * 9,
        y = 300 - (150 + hash(i + 2) * 190) * a + 140 * a * a
      rect(x, y, 3, Math.abs(Math.sin(a * 9 + i)) * 4 + 1, pick([ORANGE, 'ffd047', CREAM, '66bef6', '5cbc64'], i))
    }
}
let still
export function pitch(ctx, t) {
  still ??= layer(END, H, ground)
  const lead = track(t, [[P, 330], [KICKS[0], 300], [KICKS[1], 500], [KICKS[2], 715], [KICKS[3], 925], [GOAL, 1010], [GOAL + 0.9, 930]])
  const zoom = track(t, [[P, 1.0], [KICKS[0], 1.28], [KICKS[2], 1.18], [KICKS[3], 1.5], [GOAL, 1.34], [GOAL + 0.9, 1.5]]),
    y = track(t, [[P, 180], [KICKS[0], 212], [KICKS[2], 200], [KICKS[3], 226], [GOAL + 0.9, 224]])
  shoot(ctx, { x: clamp(lead, 320 / zoom, END - 320 / zoom), y: clamp(y, 180 / zoom, H - 180 / zoom), zoom }, () => scene(t))
  vignette(ctx, 0.3, '#3a1c30')
}

// ---------------------------------------------------------------- the team photo
function photo(t) {
  // 640x360 picture; the medals catch the light as it develops
  g.drawImage(still, 440, 0, W, H, 0, 0, W, H)
  rect(0, 0, W, H, 'ffcf8a22')
  // banner
  const sag = (x) => 5 * Math.sin((x / 420) * Math.PI)
  for (let x = 0; x < 420; x++) {
    rect(110 + x, 30 + sag(x), 1, 74, INK)
    rect(110 + x, 32 + sag(x), 1, 70, x % 420 < 8 || x > 411 ? 'fff1ca' : ORANGE)
  }
  centred('THIRD PLACE', 320, 45, CREAM, 4)
  centred('OUR FIRST BSAI ALL-IRELANDS', 320, 84, INK, 2)
  const back = [TEAM[4], TEAM[1], TEAM[2], TEAM[5]],
    front = [TEAM[0], TEAM[3], TEAM[6]]
  back.forEach((p, i) => portrait(173 + i * 98, 236, p, t))
  front.forEach((p, i) => {
    portrait(222 + i * 98, 284, { ...p, cheer: i === 1 ? [1, 1] : i ? [0, 1] : [1, 0] }, t)
  })
  // bronze for everyone
  const medal = (x, y, i) => {
    line(x - 6, y - 14, x, y, '3f8bb9', 2)
    line(x + 6, y - 14, x, y, '3f8bb9', 2)
    oval(x, y + 3, 6, 6, INK)
    oval(x, y + 3, 5, 5, 'c87a3a')
    oval(x - 1, y + 2, 3, 3, 'f0b070')
    const s = Math.max(0, Math.sin(t * 4 + i * 1.3)) ** 8 * 7
    if (s > 1) {
      rect(x - s, y + 2, s * 2 + 1, 1, 'fff6dc')
      rect(x, y + 2 - s, 1, s * 2 + 1, 'fff6dc')
    }
  }
  back.forEach((p, i) => medal(173 + i * 98, 200, i))
  front.forEach((p, i) => medal(222 + i * 98, 248, i + 4))
  ball(420, 282, 9, 0.4)
  catBack(470, 270)
}
export function photoFrame(ctx, t) {
  still ??= layer(END, H, ground)
  shoot(ctx, { y: 159, zoom: mix(1.33, 1.28, step(t, T.photo, T.home)) }, () => photo(t))
}
let print
export function photoPrint() {
  if (!print) {
    print = createCanvas(1360, 880)
    const p = print.getContext('2d')
    p.fillStyle = '#' + CREAM
    p.fillRect(0, 0, 1360, 880)
    p.translate(40, 40)
    photoFrame(p, T.home)
  }
  return print
}
