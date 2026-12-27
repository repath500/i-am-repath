// Scenes: a student room that fills with parcels, and the fab floor next door.
// They share one world and one belt, so the camera can simply walk through the wall.
import {
  H, INK, CREAM, ORANGE, g, clamp, mix, ease, step, hash, pick, rect, oval, poly, line, blend, text, centred, layer, shoot, vignette, track, person, rayBack, catBack, parcel, belt, tick, RAY,
} from './pixel.mjs'
import { T, ORDERS } from './timeline.mjs'

const WALL = 640, // the party wall
  F = 664, // the factory starts here
  END = 1560
const SCREEN = { x: 226, y: 104, w: 128, h: 82 }

// ---------------------------------------------------------------- student room
function bedroom() {
  for (let y = 0; y < 270; y++) rect(0, y, WALL, 1, blend('1d2450', '3d3264', y / 270))
  for (let x = 0; x < WALL; x += 32) rect(x, 0, 1, 262, 'ffffff08')
  // window: tower blocks and rain
  rect(34, 40, 122, 112, INK)
  rect(37, 43, 116, 106, 'b46a4a')
  for (let i = 0; i < 98; i++) rect(41, 47 + i, 108, 1, blend('0d1a38', '51508a', i / 98))
  for (let i = 0; i < 24; i++) rect(42 + hash(i) * 104, 48 + hash(i + 50) * 45, 1, 1, 'fff6dc')
  for (let i = 0; i < 6; i++) {
    const h = 28 + hash(i + 7) * 34,
      x = 41 + i * 18
    rect(x, 145 - h, 18, h, pick(['26345c', '1c2848', '303a66'], i))
    for (let a = 3; a < 15; a += 5)
      for (let b = 5; b < h - 3; b += 7)
        rect(x + a, 145 - h + b, 3, 4, hash(i * 9 + a + b * 3) > 0.45 ? 'ffcf7a' : '3c4a78')
  }
  rect(93, 43, 4, 106, 'b46a4a')
  rect(30, 152, 130, 5, 'd17a50')
  rect(30, 152, 130, 1, 'ffc588')
  // shelf of set texts
  rect(396, 144, 176, 5, 'b46a4a')
  rect(396, 144, 176, 1, 'ffbf87')
  for (let i = 0, x = 402; x < 520; i++) {
    const w = 8 + Math.floor(hash(i + 3) * 6),
      h = 24 + Math.floor(hash(i + 8) * 12),
      c = pick(['e74b19', '3f8bb9', '508f40', 'ffb345', 'fff1ca', '8a5a9c'], i * 3)
    rect(x, 144 - h, w, h, INK)
    rect(x + 1, 145 - h, w - 2, h - 1, c)
    rect(x + 1, 145 - h, 2, h - 1, blend(c, 'ffffff', 0.35))
    rect(x + 3, 150 - h, w - 5, 2, INK)
    x += w
  }
  poly([[538, 144], [534, 126], [558, 126], [554, 144]], ORANGE)
  for (const [a, b] of [[-10, -14], [-3, -22], [5, -19], [11, -10]]) {
    line(546, 126, 546 + a, 126 + b, '2f7d52', 3)
    oval(546 + a, 126 + b, 4, 4, '5cbc64')
  }
  // world map, for the parcels
  rect(396, 34, 176, 84, INK)
  rect(399, 37, 170, 78, '24507a')
  for (const [x, y, a, b] of [[425, 58, 15, 11], [432, 68, 7, 6], [446, 90, 9, 13], [484, 56, 12, 7], [488, 82, 12, 17], [524, 60, 28, 13], [532, 74, 9, 8], [551, 95, 10, 6]])
    oval(x, y, a, b, '5f9a7c')
  for (let i = 0; i < 90; i++) rect(400 + hash(i) * 166, 38 + hash(i + 200) * 74, 2, 1, '2d5d8a')
  // bed
  rect(486, 206, 152, 62, INK)
  rect(488, 226, 148, 40, '8a4a3c')
  rect(488, 208, 148, 26, 'dfeaf0')
  poly([[520, 208], [636, 206], [636, 246], [514, 246]], '3f8bb9')
  for (let i = 0; i < 6; i++) rect(526 + i * 18, 208, 6, 38, '66bef6')
  rect(490, 198, 32, 16, INK)
  rect(491, 199, 30, 14, CREAM)
  // floor, rug
  rect(0, 262, WALL, 20, '5a3b4c')
  rect(0, 262, WALL, 2, 'a9685a')
  for (let i = 0; i < 30; i++) rect(i * 23, 264, 1, 18, '452c40')
  // desk
  rect(176, 206, 236, 8, INK)
  rect(177, 207, 234, 6, 'd17a50')
  rect(177, 207, 234, 1, 'ffc588')
  for (const x of [184, 396]) {
    rect(x, 214, 9, 52, INK)
    rect(x + 1, 214, 6, 51, 'a95c43')
  }
  // monitor body
  const s = SCREEN
  rect(s.x - 7, s.y - 7, s.w + 14, s.h + 14, INK)
  rect(s.x - 5, s.y - 5, s.w + 10, s.h + 10, '52677f')
  rect(s.x - 5, s.y - 5, s.w + 10, 1, 'a9bccb')
  rect(280, 192, 20, 12, INK)
  rect(262, 202, 56, 5, INK)
  // lamp and noodles
  rect(384, 204, 22, 3, INK)
  line(394, 204, 398, 172, INK, 2)
  poly([[376, 180], [390, 164], [404, 170], [398, 184]], ORANGE)
  rect(196, 190, 18, 17, INK)
  rect(197, 191, 16, 15, 'e74b19')
  rect(197, 195, 16, 4, CREAM)
  line(208, 190, 216, 176, 'd99a66', 2)
}
const PRODUCTS = [
  (x, y) => { rect(x - 6, y - 10, 12, 20, INK); rect(x - 5, y - 9, 10, 18, '66bef6'); rect(x - 3, y - 7, 4, 4, INK) },
  (x, y) => { rect(x - 8, y - 6, 14, 13, INK); rect(x - 7, y - 5, 12, 11, 'ffd047'); rect(x + 6, y - 3, 4, 7, INK) },
  (x, y) => { poly([[x - 10, y + 6], [x - 10, y - 5], [x - 2, y - 5], [x + 11, y + 1], [x + 11, y + 6]], INK); poly([[x - 8, y + 2], [x - 8, y - 3], [x - 3, y - 3], [x + 8, y + 2]], ORANGE); rect(x - 9, y + 4, 19, 2, CREAM) },
  (x, y) => { poly([[x - 9, y + 1], [x - 5, y - 10], [x + 5, y - 10], [x + 9, y + 1]], INK); poly([[x - 7, y], [x - 4, y - 8], [x + 4, y - 8], [x + 7, y]], '8df4bf'); rect(x - 1, y + 1, 3, 7, INK); rect(x - 5, y + 8, 11, 2, INK) },
]
function shopScreen(t) {
  const { x, y, w, h } = SCREEN,
    n = ORDERS.filter((a) => a <= t).length,
    hot = ORDERS.some((a) => t >= a && t < a + 0.16)
  rect(x, y, w, h, 'fff7e2')
  rect(x, y, w, 13, ORANGE)
  text('MY SHOP', x + 5, y + 3, CREAM)
  rect(x + w - 26, y + 3, 21, 8, INK)
  centred(String(n), x + w - 15, y + 4, 'ffd047')
  for (let i = 0; i < 4; i++) {
    const a = x + 6 + i * 30
    rect(a, y + 18, 26, 32, pick(['cfe8f5', 'ffe0b8', 'd9f0dc', 'f7d3cc'], i))
    PRODUCTS[i](a + 13, y + 33)
  }
  for (let i = 0; i < 3; i++) {
    const row = n - i
    if (row < 1) break
    rect(x + 6, y + 54 + i * 9, w - 12, 8, !i && hot ? 'ffd047' : 'eadfc6')
    text('NEW ORDER', x + 9, y + 55 + i * 9, INK)
    tick(x + w - 17, y + 55 + i * 9, '3a9a62')
  }
}

// belt: distance travelled, slowed to nothing while the line is down
const pace = (t) =>
  t < T.stop - 0.1 ? 62 : t < T.fix ? 62 * clamp((T.stop + 0.25 - t) / 0.35) : 62 + 60 * ease(step(t, T.fix, T.fix + 0.7))
const TRAVEL = [0]
for (let i = 1; i < 70 * 60; i++) TRAVEL.push(TRAVEL[i - 1] + pace(i / 60) / 60)
const travel = (t) => mix(TRAVEL[Math.floor(t * 60)], TRAVEL[Math.floor(t * 60) + 1], (t * 60) % 1)

// parcels: every order leaves the screen as a product and lands as a box
const HEAPS = [148, 108, 452, 68, 148, 494, 108, 536, 68, 452, 28, 494, 148, 578, 108, 536, 68, 452, 28, 494]
const FLIGHT = 0.75
const heap = []
{
  const tops = []
  ORDERS.forEach((at, i) => {
    if (i % 5 === 1 || i % 5 === 3) return heap.push({ at, i, belt: true, x: 408 + hash(i) * 60 })
    const x = HEAPS[Math.floor((i * 3) / 5) % HEAPS.length] + (hash(i) - 0.5) * 4,
      w = 28 + Math.floor(hash(i) * 10),
      h = 20 + Math.floor(hash(i + 3) * 9)
    const base = Math.min(270, ...tops.filter((b) => Math.abs(b.x - x) < (b.w + w) / 2 - 3).map((b) => b.y))
    tops.push({ x, w, y: base - h })
    heap.push({ at, i, x, y: base, w, h })
  })
}
function orders(t, front) {
  for (const p of heap) {
    const age = t - p.at,
      down = age >= FLIGHT
    if (age < 0) continue
    if (down) {
      if (!!p.belt !== front) continue
      if (p.belt) {
        const x = p.x + travel(t) - travel(p.at + FLIGHT)
        if (x < WALL + 14) parcel(x, 281, p.i)
      }
      else {
        const squash = age < FLIGHT + 0.09 ? 3 : 0
        parcel(p.x, p.y, p.i, p.w + squash, p.h - squash)
      }
    } else if (front) {
      const k = age / FLIGHT,
        x = mix(290, p.x, k),
        y = mix(140, p.belt ? 281 : p.y, k * k) - Math.sin(k * Math.PI) * 62
      if (k < 0.42) PRODUCTS[p.i % 4](Math.round(x), Math.round(y))
      else if (k < 0.55) {
        for (let j = 0; j < 7; j++) oval(x + Math.cos(j) * 13 * (k - 0.3) * 5, y - 8 + Math.sin(j * 2.1) * 10, 5, 4, 'fff1ca')
      } else parcel(x, y, p.i, p.w, p.h)
    }
  }
}
function bedroomLive(t) {
  for (let i = 0; i < 20; i++) {
    const y = (hash(i) * 150 + t * (90 + hash(i + 2) * 60)) % 104
    if (y < 92) rect(41 + hash(i + 5) * 107, 47 + y, 1, 5, 'b5d8f566')
  }
  rect(93, 43, 4, 106, 'b46a4a')
  // string of bulbs
  for (let i = 0; i < 27; i++) {
    const x = i * 24.5,
      y = 14 + Math.sin(((x % 160) / 160) * Math.PI) * 13
    rect(x, y - 2, 1, 2, INK)
    const on = Math.sin(t * 2 + i * 1.7) > -0.5
    if (on) oval(x, y + 2, 6, 6, 'ffd78318')
    oval(x, y + 2, 2, 2, on ? 'ffe8a4' : 'b9815a')
  }
  // each order draws a route on the map
  ORDERS.forEach((at, i) => {
    const k = clamp((t - at) / 0.9),
      a = [[425, 58], [446, 90], [524, 60], [532, 76], [551, 95], [488, 78]][i % 6]
    if (!k || t - at > 2.6) return
    const n = Math.floor(k * 16)
    for (let j = 0; j < n; j++) {
      const u = j / 16
      rect(mix(478, a[0], u), mix(52, a[1], u) - Math.sin(u * Math.PI) * 13, 2, 1, 'fff1ca')
    }
    rect(a[0] - 1, a[1] - 1, 4, 4, ORANGE)
  })
  rect(477, 50, 4, 4, CREAM)
  shopScreen(t)
  for (let i = 0; i < 4; i++) oval(290, 158, 122 - i * 24, 74 - i * 14, 'ffe5b60a')
  poly([[384, 180], [400, 184], [428, 206], [350, 206]], 'ffd78326')
  orders(t, false)
  // Ray, from behind, exactly as he sits on the quay
  const type = Math.floor(t * 9) % 2
  rayBack(263, 192 + (Math.sin(t * 3) > 0 ? 1 : 0))
  rect(258, 234, 62, 9, INK)
  rect(260, 235, 58, 6, '35507c')
  rect(260, 235, 58, 1, '7890ac')
  rect(286, 243, 6, 18, INK)
  rect(270, 260, 40, 4, INK)
  rect(256 + type * 2, 203, 8, 5, 'f59952')
  rect(317 - type * 2, 203, 8, 5, 'f59952')
  catBack(352, 184)
}

// ---------------------------------------------------------------- fab floor
const TOOLS = [712, 838, 1300, 1430]
const fabLight = (t) => (t >= T.stop && t < T.fix ? 'e74b19' : '3fcf8c')
function fab() {
  for (let y = 0; y < 270; y++) rect(F, y, END - F, 1, blend('9fc0d3', 'dcebf0', clamp(y / 210)))
  for (let x = F; x < END; x += 48) {
    rect(x, 0, 1, 262, '86a9bf')
    rect(x + 1, 0, 1, 262, 'f3fbfc')
  }
  for (let y = 60; y < 262; y += 50) rect(F, y, END - F, 1, '9fbccc')
  // light panels
  rect(F, 0, END - F, 20, '6d8fa8')
  for (let x = F + 12; x < END; x += 84) {
    rect(x, 4, 66, 11, INK)
    rect(x + 1, 5, 64, 9, 'ffffff')
    poly([[x, 20], [x + 66, 20], [x + 92, 262], [x - 26, 262]], 'ffffff12')
  }
  // the yellow bay behind glass
  for (const x of [694, 1282]) {
    rect(x, 58, 268, 106, INK)
    for (let i = 0; i < 100; i++) rect(x + 3, 61 + i, 262, 1, blend('ffd257', 'c98a32', i / 100))
    for (let i = 0; i < 6; i++) {
      const a = x + 14 + i * 42,
        h = 34 + hash(i + x) * 28
      rect(a, 161 - h, 32, h, 'a96f2a')
      rect(a, 161 - h, 32, 2, 'ffe9a0')
      rect(a + 6, 169 - h, 14, 9, '7a4c22')
    }
    for (let i = 1; i < 4; i++) rect(x + i * 67, 58, 3, 106, INK)
    poly([[x + 20, 61], [x + 44, 61], [x + 6, 161], [x + 3, 161], [x + 3, 110]], 'ffffff30')
  }
  // overhead track
  rect(F, 34, END - F, 6, INK)
  rect(F, 35, END - F, 2, 'c5d3df')
  // process tools
  for (const [i, x] of TOOLS.entries()) {
    rect(x, 132, 112, 134, INK)
    rect(x + 2, 134, 108, 130, 'dfeaf0')
    rect(x + 2, 134, 108, 3, 'ffffff')
    rect(x + 98, 137, 12, 127, 'a9bfce')
    rect(x + 2, 236, 108, 28, '7f9bb0')
    for (let k = 0; k < 9; k++) rect(x + 12 + k * 9, 243, 5, 14, '53708a')
    oval(x + 40, 184, 26, 26, INK)
    oval(x + 40, 184, 23, 23, '9db6c6')
    rect(x + 74, 156, 22, 30, INK)
    rect(x + 75, 157, 20, 28, '17304a')
    text(['ETCH', 'IMPLANT', 'DEPOSIT', 'INSPECT'][i], x + 9, 143, '35507c')
    for (let k = 0; k < 3; k++) rect(x + 75 + k * 7, 194, 5, 5, ['e74b19', 'ffb345', '3fcf8c'][k])
  }
  // floor tiles
  rect(F, 262, END - F, 20, '7f9bb0')
  rect(F, 262, END - F, 2, 'eef5f8')
  for (let x = F; x < END; x += 24) rect(x, 264, 1, 18, '66859c')
}
export function waferArt() {
  const R = 100
  oval(R, R, 99, 99, INK)
  oval(R, R, 97, 97, 'b9c8e4')
  for (let j = 0; j < 17; j++)
    for (let i = 0; i < 17; i++) {
      const x = 7 + i * 11,
        y = 7 + j * 11
      if (Math.max(...[[0, 0], [10, 0], [0, 10], [10, 10]].map(([a, b]) => Math.hypot(x + a - R, y + b - R))) > 94) continue
      const c = blend(blend('6f7fd0', '58c4c8', (i + j) / 32), 'f29ac0', clamp(Math.sin(i * 0.5 - j * 0.3) * 0.7))
      rect(x, y, 10, 10, c)
      rect(x, y, 10, 1, blend(c, 'ffffff', 0.5))
      rect(x + 2, y + 3, 3, 4, blend(c, INK, 0.45))
      rect(x + 6, y + 3, 2, 2, blend(c, 'fff1ca', 0.6))
      rect(x + 6, y + 6, 3, 1, blend(c, INK, 0.3))
    }
  rect(R - 4, 195, 8, 5, INK)
}
function smallWafer(x, y, r, t) {
  oval(x, y, r + 1, r + 1, INK)
  oval(x, y, r, r, '9fb6ec')
  oval(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.6, 'c3b8f2')
  const a = t * 2
  line(x, y, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, 'f7d3f0', 2)
  for (let k = -r + 4; k < r; k += 5) {
    rect(x - Math.sqrt(r * r - k * k) + 1, y + k, Math.sqrt(r * r - k * k) * 2 - 1, 1, '6f7fd088')
    rect(x + k, y - Math.sqrt(r * r - k * k) + 1, 1, Math.sqrt(r * r - k * k) * 2 - 1, '6f7fd088')
  }
}
function cassette(x) {
  x = Math.round(x)
  rect(x - 16, 255, 32, 26, INK)
  rect(x - 15, 256, 30, 24, 'eaf3f6')
  rect(x - 12, 259, 24, 15, '27405f')
  for (let i = 0; i < 6; i++) {
    rect(x - 11 + i * 4, 260, 2, 13, pick(['b8a4ee', '8fd3e0', 'f2a9cc'], i))
    rect(x - 11 + i * 4, 260, 1, 13, 'ffffff')
  }
  rect(x - 15, 276, 30, 4, ORANGE)
  rect(x - 7, 252, 14, 3, INK)
}
function board(t) {
  const down = t >= T.stop && t < T.fix,
    blink = Math.floor(t * 5) % 2,
    c = down ? 'ff6543' : '5fe0a0'
  rect(974, 46, 296, 100, INK)
  rect(977, 49, 290, 94, '52677f')
  rect(977, 49, 290, 1, 'a9bccb')
  rect(980, 52, 284, 88, '0c1a30')
  for (const x of [1010, 1230]) rect(x, 40, 4, 7, INK)
  text('MANUFACTURING FLOOR', 990, 58, '9ad8ff')
  if (!down || blink) {
    rect(1168, 55, 88, 13, down ? 'a92c1c' : '1f6a4c')
    centred(down ? 'STOPPED' : 'RUNNING', 1212, 58, CREAM)
  }
  // lots moving station to station
  const run = travel(t) * 0.9
  for (let i = 0; i < 8; i++) {
    const x = 994 + ((run + i * 33) % 256)
    if (x < 1250) rect(x, 91, 5, 4, 'ffd047')
  }
  for (let i = 0; i < 6; i++) {
    const x = 1000 + i * 48
    if (i < 5) rect(x + 10, 92, 30, 2, '35507c')
    const bad = down && i === 3,
      wave = t > T.fix && t < T.fix + 0.18 * i
    rect(x - 10, 82, 21, 21, bad ? (blink ? 'ff6543' : '7c2c24') : wave ? 'ffb345' : '2d6f5a')
    rect(x - 8, 84, 17, 17, '0c1a30')
    if (bad) text('!', x - 2, 89, 'ff6543')
    else tick(x - 4, 89, wave ? 'ffb345' : '5fe0a0')
  }
  // the fix, typed at the console
  const code = 'IF (TOOL.READY) LOT.NEXT()',
    n = Math.floor(step(t, T.stop + 0.75, T.fix - 0.25) * code.length)
  rect(990, 112, 264, 17, '14294a')
  if (t < T.stop + 0.7) for (let i = 0; i < 40; i++) rect(996 + i * 6, 122 - (4 + 4 * Math.sin(i * 0.6 + run * 0.05)), 4, 4 + 4 * Math.sin(i * 0.6 + run * 0.05), c)
  else {
    text(code.slice(0, n), 996, 117, t > T.fix ? '8df4bf' : CREAM, 1)
    if (t < T.fix && blink) rect(996 + n * 6, 116, 5, 9, ORANGE)
    if (t >= T.fix) tick(1236, 117, '8df4bf', 1)
  }
}
function robotArm(t) {
  // reaches into a cassette, then lifts one wafer up to the lens
  const lift = ease(step(t, T.wafer - 0.75, T.wafer + 0.2)),
    down = t >= T.stop && t < T.fix,
    idle = down ? 0 : Math.sin(travel(t) / 22)
  const base = [1210, 262],
    hand = [mix(1168 + idle * 14, 1150, lift), mix(222 + idle * 10, 176, lift)],
    mid = [mix(1222 - idle * 5, 1208, lift), mix(186, 158, lift)]
  rect(1192, 250, 36, 16, INK)
  rect(1194, 252, 32, 12, '52677f')
  for (const [w, c] of [[13, INK], [10, ORANGE]]) {
    for (const [a, b] of [[base, mid], [mid, hand]])
      for (let i = 0; i <= 40; i++) rect(mix(a[0], b[0], i / 40) - w / 2, mix(a[1], b[1], i / 40) - w / 2 - (a === base ? 6 : 0), w, w, c)
  }
  for (const [x, y] of [mid, hand]) {
    oval(x, y - 2, 8, 8, INK)
    oval(x, y - 2, 6, 6, CREAM)
    oval(x, y - 2, 2, 2, INK)
  }
  if (t > T.wafer - 0.6 && t < T.wafer + 0.25) smallWafer(hand[0] - 14, hand[1] - 16, 19, t)
  return hand
}
const SUIT = { ...RAY, top: 'eef5f8', lit: 'ffffff', dark: 'b3c8d6', legs: 'dbe7ee', shoes: '9fb6c6', glove: '66bef6', style: 'hood', stripe: ORANGE, hood: false }
function fabLive(t) {
  const c = fabLight(t),
    run = travel(t),
    down = t >= T.stop && t < T.fix
  for (let i = 0; i < 8; i++) {
    // carriers on the overhead track
    const x = F - 60 + ((run * 0.8 + i * 128) % (END - F + 80))
    if (x < F + 14) continue
    rect(x - 2, 38, 4, 7, INK)
    rect(x - 13, 44, 27, 20, INK)
    rect(x - 12, 45, 25, 18, i % 3 ? 'eaf3f6' : ORANGE)
    rect(x - 8, 50, 17, 9, '27405f')
    for (let k = 0; k < 4; k++) rect(x - 6 + k * 4, 51, 2, 7, 'b8a4ee')
  }
  for (const [i, x] of TOOLS.entries()) {
    // light stack, porthole, readout
    const wave = t > T.fix && t < T.fix + 0.13 * (i + 1),
      col = wave ? 'e74b19' : c,
      on = !down || Math.floor(t * 5) % 2
    rect(x + 86, 108, 10, 25, INK)
    ;['e74b19', 'ffb345', '3fcf8c'].forEach((k, j) => rect(x + 87, 109 + j * 8, 8, 7, k === col && on ? k : blend(k, INK, 0.65)))
    if (on) oval(x + 91, col === 'e74b19' ? 112 : 128, 15, 13, col + '40')
    oval(x + 40, 184, 19, 19, '17304a')
    smallWafer(x + 40, 184, 14, (run + i * 9) / 24)
    if (i !== 3) oval(x + 40, 184, 18, 18, ['ff8a4d', '66bef6', 'b8a4ee'][i] + '38')
    for (let k = 0; k < 6; k++) rect(x + 77, 160 + k * 4, 4 + hash(k + i * 7 + Math.floor(run / 9)) * 12, 2, col === 'e74b19' ? 'ff6543' : '8df4bf')
  }
  board(t)
  // console
  rect(1100, 214, 26, 52, INK)
  rect(1102, 216, 22, 48, '7f9bb0')
  poly([[1090, 212], [1122, 204], [1132, 211], [1132, 218], [1090, 218]], INK)
  poly([[1093, 212], [1121, 206], [1129, 212], [1129, 215], [1093, 215]], 'dfeaf0')
  rect(1114, 178, 5, 30, INK)
  rect(1110, 168, 34, 26, INK)
  rect(1112, 170, 30, 22, down ? '7c2c24' : '1f6a4c')
  for (let i = 0; i < 4; i++) rect(1115, 173 + i * 4, 8 + hash(i + Math.floor(t * 4)) * 16, 2, CREAM)
  const typing = t > T.stop + 0.7 && t < T.fix - 0.1,
    k = typing ? Math.floor(t * 12) % 2 : 0,
    press = t > T.fix - 0.12 && t < T.fix + 0.2,
    joy = t > T.fix + 0.25 && t < T.fix + 1.2
  const walk = 1 - step(t, T.pan + 0.9, T.pan + 3.4)
  const x = mix(1066, 960, walk)
  person(x, 257, walk > 0
      ? { ...SUIT, ...run2(t) }
      : { ...SUIT, lean: typing ? 4 : 1, nod: down && !typing ? -2 : 0, happy: joy, hands: joy ? [[8, -18], [13, -19]] : press ? [[16, 2], [18, 6]] : [[19, 5 - k * 3], [20, 2 + k * 3]], elbow: 1 }, t)
  robotArm(t)
}
const run2 = (t) => {
  const s = Math.sin(t * 9)
  return { feet: [[-s * 9, -Math.max(0, -Math.cos(t * 9)) * 5], [s * 9, -Math.max(0, Math.cos(t * 9)) * 5]], hands: [[s * 7, 20], [-s * 7, 20]], bob: -Math.abs(s) }
}

function partyWall() {
  rect(WALL, 0, F - WALL, 282, INK)
  rect(WALL + 3, 0, F - WALL - 6, 282, '8a5a50')
  for (let y = 0; y < 230; y += 9)
    for (let i = 0; i < 2; i++) rect(WALL + 4 + i * 9 - (y % 2) * 3, y, 7, 7, pick(['a96a58', '94584c', 'b97a62'], y + i))
  rect(WALL - 6, 218, F - WALL + 12, 6, INK)
}
function hatch(t) {
  // strip curtain, over everything on the belt
  rect(WALL - 5, 222, 34, 4, 'ffb345')
  for (let i = 0; i < 5; i++) {
    const sway = Math.sin(t * 7 + i) * 2
    line(WALL - 2 + i * 6, 226, WALL - 2 + i * 6 + sway, 278, i % 2 ? '9ad8ffcc' : 'c9ecffcc', 5)
  }
}

let still
export function works(ctx, t) {
  still ??= layer(END, H, () => {
    bedroom()
    fab()
    partyWall()
  })
  const pan = ease(step(t, T.pan, T.pan + 2.5))
  const x = mix(track(t, [[T.room, 290], [T.room + 3.6, 320]]), 1112, pan) + 16 * step(t, T.pan + 2.5, T.wafer)
  const zoom = track(t, [[T.room, 2.35], [T.room + 0.9, 2.2], [T.room + 4.4, 1.04], [T.pan + 0.7, 1.04], [T.pan + 2.6, 1.22], [T.stop, 1.24], [T.stop + 1.3, 1.52], [T.fix, 1.52], [T.fix + 0.8, 1.26]])
  const y = track(t, [[T.room, 152], [T.room + 4.4, 180], [T.pan + 0.8, 180], [T.pan + 2.6, 168], [T.stop, 168], [T.stop + 1.3, 150], [T.fix, 150], [T.fix + 0.8, 166]])
  const jolt = t > T.stop && t < T.stop + 0.3 ? Math.sin(t * 90) * 2 * (T.stop + 0.3 - t) * 3 : 0
  shoot(ctx, { x: x + jolt, y: clamp(y, 180 / zoom, 360 - 180 / zoom), zoom }, () => {
    g.drawImage(still, 0, 0)
    if (x < 1000) bedroomLive(t)
    if (x > 330) fabLive(t)
    const d = travel(t)
    belt(0, END, d)
    orders(t, true)
    if (x > 330) {
      // cassettes; boxes go through the wall and come out as these
      for (let i = -6; i < 24; i++) {
        const cx = F + 30 + (d % 104) + i * 104
        if (cx > F - 4 && cx < END) cassette(cx)
      }
      rect(WALL, 224, F - WALL, 58, '2a1c2c')
      hatch(t)
    }
    if (t >= T.stop && t < T.fix) rect(F, 0, END - F, 282, Math.floor(t * 5) % 2 ? 'e74b1920' : 'e74b190c')
  })
  vignette(ctx, mix(0.6, 0.28, pan))
}
// where the wafer sits on screen when it leaves the arm
export const WAFER_FROM = { x: 0, y: 0 }
{
  const zoom = 1.26,
    x = 1112 + 16
  WAFER_FROM.x = 640 + (1136 - x) * 2 * zoom
  WAFER_FROM.y = 360 + (160 - 166) * 2 * zoom
}
