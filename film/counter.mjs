// Scene: a Waterford takeaway counter, Friday night. Every pixel is drawn here.
// counter(ctx, t) paints one full 1280x720 frame for t in 0..8 and keeps no
// state between frames, so frames can be rendered in any order.
import { createCanvas } from '@napi-rs/canvas'
import {
  W, H, INK, CREAM, ORANGE, g, use, clamp, mix, ease, step, hash, pick, rect, oval, poly, line, blend, alpha, text, width, layer,
} from './pixel.mjs'

const SLOT = 172 // printer mouth
const HERO = { x: 320, y: SLOT - 25.5, w: 44, h: 51 } // ends at 440x510 on screen
const PUSH = [5.55, 7.25]

// ---------------------------------------------------------------- the room
const WIN = { x: 18, y: 26, w: 192, h: 122 }

function quayside() {
  const { x: X, y: Y, w, h } = WIN
  const water = Y + 88
  for (let i = 0; i < 88; i++)
    rect(X, Y + i, w, 1, blend('0d1a38', '5a4a72', (i / 88) ** 1.5))
  for (let i = 0; i < 46; i++)
    rect(
      X + hash(i) * w,
      Y + hash(i + 90) * 52,
      1,
      1,
      pick(['fff6dc', '8fb4df', '6f86b8'], i),
    )
  oval(X + 156, Y + 21, 10, 10, 'ffe9b8')
  oval(X + 153, Y + 19, 6, 6, 'fff8e2')
  rect(X + 159, Y + 24, 3, 2, 'f0cf98')
  for (const [cx, cy, s] of [
    [48, 25, 26],
    [128, 38, 30],
    [84, 14, 14],
  ])
    for (let k = 0; k < 4; k++)
      rect(X + cx - s / 2 + k * 3, Y + cy + k, s + (k % 2) * 9, 1, '8a7a9c66')
  for (let x = 0; x < w; x++)
    rect(
      X + x,
      Y + 63 + 5 * Math.sin(x / 21) + 2 * Math.sin(x / 6),
      1,
      26,
      '2c3a60',
    )
  const house = (x, bw, bh, i) => {
    const wall = pick(['8d7f86', '92525a', '9c7650', '4c7188', '8a6470'], i),
      y = water - bh
    rect(X + x, y, bw, bh, wall)
    rect(X + x + bw - 3, y, 3, bh, blend(wall, INK, 0.45))
    poly(
      [
        [X + x - 1, y],
        [X + x + 3, y - 5],
        [X + x + bw - 3, y - 5],
        [X + x + bw + 1, y],
      ],
      '252c4c',
    )
    rect(X + x + 2, y - 8, 3, 6, '342f4c')
    for (let a = x + 2; a < x + bw - 3; a += 5)
      for (let b = y + 3; b < water - 6; b += 7)
        rect(
          X + a,
          b,
          3,
          4,
          hash(a * 3 + b) > 0.42
            ? pick(['ffdc88', 'ffb552', 'ffe9b8'], a + b)
            : '27324f',
        )
    rect(X + x + 1, water - 5, bw - 2, 1, 'ffd783')
  }
  for (let x = 0, i = 0; x < w - 8; i++) {
    const bw = Math.min(w - x, 13 + Math.floor(hash(i + 4) * 9))
    if (!(x > 44 && x < 74) && !(x > 126 && x < 150))
      house(x, bw, 19 + Math.floor(hash(i + 60) * 15), i)
    x += bw
  }
  // cathedral
  rect(X + 40, water - 28, 38, 28, '93705f')
  for (let a = 43; a < 76; a += 6) rect(X + a, water - 21, 2, 9, 'ffcf7a')
  rect(X + 52, water - 48, 13, 48, 'b98c69')
  rect(X + 61, water - 48, 4, 48, '6d5059')
  poly(
    [
      [X + 51, water - 47],
      [X + 58.5, water - 78],
      [X + 66, water - 47],
    ],
    '33426a',
  )
  poly(
    [
      [X + 51, water - 47],
      [X + 58.5, water - 78],
      [X + 57, water - 47],
    ],
    '5a6f9c',
  )
  oval(X + 58, water - 39, 3, 3, 'fff0b3')
  // round tower
  rect(X + 125, water - 33, 24, 33, '8a6660')
  rect(X + 125, water - 33, 9, 33, 'b08369')
  for (let i = 0; i < 40; i++)
    rect(X + 126 + hash(i) * 20, water - 31 + hash(i + 9) * 29, 3, 1, '6f5257')
  poly(
    [
      [X + 122, water - 32],
      [X + 137, water - 50],
      [X + 152, water - 32],
    ],
    '2c3659',
  )
  rect(X + 129, water - 23, 2, 5, 'ffcf7a')
  rect(X + 140, water - 23, 2, 5, 'ffcf7a')
  // the Suir
  for (let i = 0; i < h - 88; i++)
    rect(X, water + i, w, 1, blend('34507a', '10203c', i / (h - 88)))
  rect(X, water, w, 2, '1b2543')
}

function room() {
  // tiled wall, warmed from the middle of the kitchen
  rect(0, 0, W, H, '15294a')
  for (let j = 0; j < 24; j++)
    for (let i = -1; i < 41; i++) {
      const x = i * 16 + (j % 2) * 8,
        y = j * 10
      const warm = clamp(1 - Math.hypot((x - 350) / 330, (y - 165) / 150))
      const c = blend(
        blend('1c3558', '29507a', hash(i * 13 + j * 71) * 0.5),
        'b77a62',
        (Math.floor(warm * 8) / 8) * 0.62,
      )
      rect(x, y, 15, 9, c)
      rect(x, y, 15, 1, blend(c, 'ffe5b6', 0.16))
      if (hash(i * 7 + j * 31) > 0.86)
        rect(x + 2, y + 2, 4, 1, blend(c, 'ffe5b6', 0.35))
    }
  rect(0, 0, W, 8, '0b1628')
  rect(0, 8, W, 2, 'e65c30')
  rect(0, 10, W, 1, 'ffbb70')

  // window over the quay
  const { x, y, w, h } = WIN
  rect(x - 7, y - 7, w + 14, h + 16, INK)
  rect(x - 5, y - 5, w + 10, h + 10, 'a95c43')
  rect(x - 5, y - 5, w + 10, 2, 'ee9460')
  rect(x - 2, y - 2, w + 4, h + 4, INK)
  quayside()
  rect(x + w / 2 - 2, y, 4, h, 'a95c43')
  rect(x + w / 2 - 2, y, 1, h, 'ee9460')
  rect(x - 9, y + h + 4, w + 18, 5, 'd17a50')
  rect(x - 9, y + h + 4, w + 18, 1, 'ffc588')
  rect(x - 9, y + h + 9, w + 18, 2, '0f1c33')

  // menu lightbox
  rect(230, 14, 200, 47, INK)
  rect(232, 16, 196, 43, 'c9562e')
  rect(234, 18, 192, 39, 'fff1ca')
  rect(234, 18, 192, 11, ORANGE)
  text('SUIRSIDE TAKEAWAY', 280, 20, CREAM)
  ;['SPICE BAG', 'CHIPS', 'CURRY CHIPS', '3 IN 1'].forEach((s, i) => {
    const a = 252 + (i % 2) * 96,
      b = 34 + Math.floor(i / 2) * 11
    rect(a - 9, b + 1, 5, 5, i % 2 ? 'ffb345' : 'e74b19')
    rect(a - 9, b + 1, 3, 2, 'fff7dc')
    text(s, a, b, INK)
  })

  // order counter housing
  rect(446, 14, 178, 47, INK)
  rect(448, 16, 174, 43, '31456b')
  rect(448, 16, 174, 1, '7d97bd')
  rect(452, 20, 166, 35, '0a1222')

  // ticket rail
  rect(226, 70, 406, 5, INK)
  rect(226, 70, 406, 2, 'c5d3df')
  rect(226, 72, 406, 1, '7890ac')

  // shelf with sauces, tubs and folded boxes
  rect(440, 143, 192, 5, 'b46a4a')
  rect(440, 143, 192, 1, 'ffbf87')
  rect(440, 148, 192, 2, '0f1c33')
  ;[
    [446, 'e74b19'],
    [456, 'ffb345'],
    [466, 'fff1ca'],
    [476, '7a2f2a'],
  ].forEach(([a, c], i) => {
    rect(a, 125, 8, 18, INK)
    rect(a + 1, 126, 6, 17, c)
    rect(a + 1, 126, 2, 17, blend(c, 'ffffff', 0.35))
    rect(a + 2, 119, 4, 6, i % 2 ? CREAM : '5cbc64')
    rect(a + 1, 132, 6, 5, CREAM)
  })
  for (let i = 0; i < 4; i++) {
    rect(492, 138 - i * 6, 34, 5, INK)
    rect(493, 138 - i * 6, 32, 4, 'dfeaf0')
    rect(493, 138 - i * 6, 32, 1, 'ffffff')
    rect(494, 140 - i * 6, 30, 1, '9fb6c6')
  }
  for (let i = 0; i < 7; i++)
    rect(534 + (i % 2), 140 - i * 3, 38, 3, i % 2 ? 'd89b78' : 'f6cf91')
  for (let i = 0; i < 3; i++) {
    rect(582 + i * 15, 126, 13, 17, INK)
    rect(583 + i * 15, 127, 11, 15, ['b9442b', '3f8bb9', '508f40'][i])
    rect(584 + i * 15, 131, 9, 6, 'fff1ca')
    rect(583 + i * 15, 126, 11, 2, 'c5d3df')
  }

  // light spilling from the menu and off the fryers
  for (let i = 0; i < 5; i++) {
    poly(
      [
        [236 + i * 5, 61],
        [424 - i * 5, 61],
        [456 - i * 13, 214],
        [204 + i * 13, 214],
      ],
      'ffb56b0e',
    )
    oval(532, 172, 100 - i * 15, 34 - i * 5, 'ff94341a')
    oval(121, 200, 88 - i * 13, 30 - i * 5, 'ff70301c')
  }

  // back worktop
  rect(0, 214, W, 48, '3f5877')
  rect(0, 214, W, 2, 'd5e2ea')
  rect(0, 216, W, 3, '8ba4bb')
  for (let i = 0; i < 150; i++)
    rect(
      hash(i) * W,
      220 + hash(i + 200) * 38,
      6 + hash(i + 5) * 26,
      1,
      pick(['55708f', '4a6485', '6c88a4'], i),
    )
  for (let i = 0; i < 9; i++)
    rect(236 + i * 6, 220 + i * 3, 168 - i * 12, 3, 'ffb56b18')

  // hob
  rect(48, 201, 150, 15, INK)
  rect(50, 203, 146, 13, '52677f')
  rect(50, 203, 146, 2, 'a9bccb')
  for (const a of [66, 118, 170]) {
    oval(a, 211, 3, 3, INK)
    rect(a, 208, 1, 3, 'ff9434')
  }
  rect(80, 197, 82, 4, '1b2740')

  // fryer
  rect(444, 172, 176, 48, INK)
  rect(446, 174, 172, 46, '7890ac')
  rect(446, 174, 172, 2, 'eef5f8')
  rect(446, 200, 172, 20, '556d8a')
  for (const a of [452, 536]) {
    rect(a, 178, 76, 21, INK)
    rect(a + 2, 180, 72, 17, 'b05e18')
    rect(a + 2, 180, 72, 2, '6b3516')
    rect(a + 8, 205, 26, 10, '0a1222')
    oval(a + 48, 210, 4, 4, INK)
    rect(a + 48, 206, 1, 4, CREAM)
    oval(a + 64, 210, 4, 4, INK)
    rect(a + 65, 210, 3, 1, CREAM)
  }

  // conveyor frame and counter front: quiet shapes only, subtitles live here
  rect(0, 254, W, 8, '1c2c48')
  rect(0, 284, W, 24, '0b1628')
  rect(0, 304, W, 4, 'd35a31')
  rect(0, 304, W, 1, 'ffab6b')
  rect(0, 308, W, 52, '13233f')
  for (let a = 0; a < W; a += 40) rect(a, 311, 1, 49, '0f1c33')
  rect(0, 308, W, 3, '0a1424')
}

// ---------------------------------------------------------------- the rush
// Print times bunch up towards 5.3s; the ticket after the last one is 1840.
const PRINTS = []
for (let at = 0.3, gap = 0.66; at < 5.3; gap = Math.max(0.075, gap * 0.865)) {
  PRINTS.push({ at, gap })
  at += gap
}
const FIRST = 1840 - PRINTS.length
const RAIL = 16

const belt = (t) => 60 + 38 * t + 15 * t * t
const BAGS = []
for (let at = -640, i = 0; at < 1000; i++) {
  BAGS.push({ at, i })
  at += mix(165, 37, clamp((at + 380) / 430)) + hash(i + 40) * 7
}

function bag(x, y, i) {
  const kind = Math.floor(hash(i + 17) * 4),
    w = 31 + Math.floor(hash(i) * 5),
    h = 34 + Math.floor(hash(i + 3) * 8)
  x = Math.round(x)
  y = Math.round(y)
  if (kind === 3) {
    // stacked boxes tied for the road
    for (let k = 0; k < 3; k++) {
      rect(x - 18, y - 11 - k * 11, 36, 11, INK)
      rect(x - 17, y - 10 - k * 11, 34, 9, 'f6cf91')
      rect(x - 17, y - 10 - k * 11, 34, 2, 'fff1ca')
      rect(x + 11, y - 8 - k * 11, 6, 7, 'd89b78')
    }
    rect(x - 2, y - 32, 4, 32, 'e74b19')
    return 33
  }
  const [face, lit, dark] = [
    ['d99a66', 'f4c98f', 'a4634a'],
    ['fff1ca', 'fffaf0', 'd3ac96'],
    ['ff7a35', 'ffb05c', 'b9442b'],
  ][kind]
  const l = x - (w >> 1)
  rect(l + 9, y - h - 7, w - 18, 2, INK)
  rect(l + 8, y - h - 6, 2, 7, INK)
  rect(l + w - 10, y - h - 6, 2, 7, INK)
  rect(l - 1, y - h - 1, w + 2, h + 1, INK)
  rect(l, y - h, w, h, face)
  rect(l, y - h, 3, h, lit)
  rect(l + w - 6, y - h, 6, h, dark)
  for (let a = 0; a < w; a += 4) rect(l + a, y - h, 2, 2, lit)
  rect(l + 5, y - h + 5, w - 13, 1, dark)
  rect(l + 4, y - 3, w - 12, 1, dark)
  oval(x - 2, y - h / 2 + 3, 7, 7, kind === 2 ? CREAM : ORANGE)
  rect(x - 5, y - h / 2 + 1, 7, 2, kind === 2 ? ORANGE : CREAM)
  rect(x - 5, y - h / 2 + 5, 5, 2, kind === 2 ? ORANGE : CREAM)
  rect(l + w - 13, y - h - 3, 9, 14, CREAM) // stapled docket
  for (let k = 0; k < 4; k++)
    rect(l + w - 11, y - h + k * 3, 5 - (k % 2) * 2, 1, '8996a5')
  return h
}

// small paper docket as a free quad, so it can flutter without blurring
function docket(cx, cy, w, h, turn, i) {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  const at = (u, v) => [cx + u * w * c - v * h * s, cy + u * w * s + v * h * c]
  const quad = (u1, v1, u2, v2, col) =>
    poly([at(u1, v1), at(u2, v1), at(u2, v2), at(u1, v2)], col)
  quad(-0.56, -0.55, 0.56, 0.55, INK)
  quad(-0.5, -0.5, 0.5, 0.5, pick([CREAM, 'fff1ca', 'fff7dc'], i))
  quad(-0.36, -0.38, 0.3, -0.22, i % 3 ? INK : ORANGE)
  for (let k = 0; k < 3; k++)
    quad(
      -0.36,
      -0.08 + k * 0.17,
      0.05 + hash(i * 5 + k) * 0.3,
      k * 0.17,
      '7b8797',
    )
}

function steam(x, y, spread, rise, n, t, id) {
  // solid puffs, composited once as a veil
  for (let i = 0; i < n; i++) {
    const phase = t * (0.3 + hash(id + i) * 0.22) + hash(id * 3 + i * 7),
      age = phase % 1,
      life = Math.floor(phase)
    const r =
      (3 + hash(i + life) * 3 + age * 9) * Math.min(1, age * 6, (1 - age) * 2.4)
    if (r < 1) continue
    const px =
      x +
      (hash(i * 9 + life + id) - 0.5) * spread +
      Math.sin(age * 5 + i) * 7 * age
    oval(px, y - age * rise, r, r * 0.72, 'ffeede')
    oval(px + r * 0.6, y - age * rise + r * 0.35, r * 0.6, r * 0.45, 'ffeede')
  }
}

function cat(x, y, t, rush) {
  // lucky cat, in a tuxedo
  const wave = Math.round(Math.sin(t * 5 + t * t * 1.7) * 4)
  oval(x, y - 10, 12, 11, INK)
  oval(x, y - 9, 7, 8, CREAM)
  oval(x, y - 27, 11, 9, INK)
  poly(
    [
      [x - 11, y - 28],
      [x - 9, y - 41],
      [x - 2, y - 33],
    ],
    INK,
  )
  poly(
    [
      [x + 11, y - 28],
      [x + 9, y - 41],
      [x + 2, y - 33],
    ],
    INK,
  )
  rect(x - 8, y - 36, 2, 3, 'ff8e6b')
  rect(x + 7, y - 36, 2, 3, 'ff8e6b')
  oval(x, y - 23, 5, 3, CREAM)
  rect(x - 6, y - 29, 3, rush > 0.55 ? 4 : 2, 'ffd047')
  rect(x + 4, y - 29, 3, rush > 0.55 ? 4 : 2, 'ffd047')
  rect(x - 5, y - 29, 1, 4, INK)
  rect(x + 5, y - 29, 1, 4, INK)
  rect(x, y - 25, 2, 1, 'ff6543')
  rect(x - 9, y - 18, 19, 3, ORANGE)
  oval(x, y - 15, 2, 2, 'ffd047')
  line(x + 11, y - 15, x + 15, y - 28 + wave, INK, 5)
  oval(x + 17, y - 31 + wave, 4, 4, INK)
  rect(x + 16, y - 32 + wave, 3, 2, CREAM)
  rect(x - 13, y - 2, 27, 3, 'ffb345')
}

function printer(t, rush, live) {
  const buzz = live ? Math.round(Math.sin(t * 95) * (0.5 + rush)) : 0
  const x = 266 + buzz,
    y = SLOT
  rect(262, 235, 118, 5, '0b162899')
  rect(x, y, 108, 65, INK)
  rect(x + 2, y + 2, 104, 61, '34486b')
  rect(x + 2, y + 2, 104, 3, '91a9c6')
  rect(x + 2, y + 5, 4, 58, '4f6890')
  rect(x + 98, y + 5, 8, 58, '22324f')
  rect(x + 22, y - 2, 64, 7, '070d18') // mouth
  rect(x + 24, y + 5, 60, 2, '6680a3')
  rect(x + 10, y + 14, 88, 24, INK)
  rect(x + 12, y + 16, 84, 20, '0a1626')
  const n = PRINTS.filter((p) => p.at <= t).length - (t < 5.38)
  text(
    live && Math.floor(t * 9) % 2 ? 'NEW ORDER' : 'NO ' + (FIRST + n),
    x + (live && Math.floor(t * 9) % 2 ? 27 : 33),
    y + 22,
    live ? 'ff9434' : '66bef6',
  )
  for (let i = 0; i < 3; i++) {
    const on = i === 0 ? live : hash(Math.floor(t * 14) + i * 9) < rush
    oval(x + 17 + i * 11, y + 48, 3, 3, INK)
    oval(
      x + 17 + i * 11,
      y + 48,
      2,
      2,
      on ? ['ff6024', 'ffd047', 'ff6024'][i] : '52677f',
    )
  }
  rect(x + 60, y + 44, 36, 9, '1a2942')
  for (let i = 0; i < 5; i++) rect(x + 63 + i * 7, y + 46, 4, 5, '6680a3')
  rect(x + 8, y + 63, 12, 3, INK)
  rect(x + 88, y + 63, 12, 3, INK)
}

function kitchen(t) {
  const rush = clamp(t / 5.2) ** 1.4
  const { x: X, y: Y, w, h } = WIN

  // river light and rain on the glass
  for (let i = 0; i < 70; i++) {
    const y = Y + 91 + Math.floor(hash(i) * 30),
      x = hash(i + 33) * (w - 14),
      on = hash(i * 3 + Math.floor(t * 3 + hash(i) * 5))
    if (on > 0.4)
      rect(
        X + x,
        y,
        3 + on * 10,
        1,
        pick(['ffd783aa', 'ffb552aa', '7fa8d899', '8a7fb088'], i),
      )
  }
  for (let i = 0; i < 26; i++) {
    const y = (hash(i) * 200 + t * (90 + hash(i + 2) * 60)) % (h + 12)
    if (y < h - 5) rect(X + hash(i + 55) * w, Y + y, 1, 5, 'b5d8f55c')
  }
  rect(X + w / 2 - 2, Y, 4, h, 'a95c43')
  rect(X + w / 2 - 2, Y, 1, h, 'ee9460')
  const neon = hash(Math.floor(t * 11)) > 0.07
  rect(X + 116, Y + 100, 62, 15, '0b1628d0')
  rect(X + 116, Y + 100, 62, 1, neon ? ORANGE : '7c3c30')
  rect(X + 116, Y + 114, 62, 1, neon ? ORANGE : '7c3c30')
  text('OPEN LATE', X + 121, Y + 104, neon ? 'ffc588' : '8b4b3a')

  // order counter
  const n = PRINTS.filter((p) => p.at <= t).length - (t < 5.38)
  const hot = PRINTS.some((p) => t >= p.at && t < p.at + 0.07)
  text('ORDERS', 458, 25, 'ff9434')
  text('TONIGHT', 458, 37, 'ff9434')
  text(String(FIRST + n), 517, 26, hot ? 'fff1ca' : ORANGE, 3)
  for (let i = 0; i < 6; i++)
    rect(
      597 + (i % 2) * 8,
      26 + (i >> 1) * 8,
      5,
      5,
      hash(i + Math.floor(t * 8) * 7) < rush ? 'ff6024' : '3a2430',
    )

  // dockets already on the rail
  const flights = PRINTS.map((p, i) => ({
    ...p,
    i,
    print: Math.min(0.26, p.gap * 0.8),
  }))
  for (const p of flights)
    if (p.i < RAIL) {
      const age = t - p.at - p.print - 0.45
      if (age >= 0)
        docket(
          240 + ((p.i * 7) % RAIL) * 25.2,
          87,
          18,
          25,
          Math.sin(age * 9) * 0.16 * Math.exp(-age * 2) +
            Math.sin(t * 6 + p.i) * 0.03 * rush,
          p.i,
        )
    }

  // wok and flame
  for (let i = 0; i < 15; i++) {
    const f = 6 + hash(i * 5 + Math.floor(t * 13)) * (9 + rush * 13),
      a = 91 + i * 4.3
    poly(
      [
        [a - 3, 202],
        [a, 202 - f],
        [a + 4, 202],
      ],
      'ff6024',
    )
    poly(
      [
        [a - 1, 202],
        [a, 202 - f * 0.55],
        [a + 2, 202],
      ],
      'ffd047',
    )
  }
  const toss = (t * (0.9 + rush * 0.5)) % 1,
    tilt = Math.round(Math.sin(toss * Math.PI * 2) * 2)
  for (let i = 0; i < 26; i++) {
    const k = (toss + hash(i) * 0.25) % 1,
      up = Math.sin(k * Math.PI) * (13 + hash(i + 8) * (17 + rush * 20))
    rect(
      94 + hash(i + 70) * 53 + Math.sin(k * 6 + i) * 3,
      179 - up,
      3 + (i % 3),
      3,
      pick(['f4b451', 'd9772c', 'e74b19', '5cbc64', 'fff1ca'], i),
    )
  }
  poly(
    [
      [82, 180 + tilt],
      [160, 180 - tilt],
      [146, 194],
      [134, 199],
      [108, 199],
      [96, 194],
    ],
    INK,
  )
  poly(
    [
      [85, 182 + tilt],
      [157, 182 - tilt],
      [143, 192],
      [132, 196],
      [110, 196],
      [99, 192],
    ],
    '3b4d69',
  )
  line(85, 181 + tilt, 157, 181 - tilt, '9db2c6')
  line(96, 187, 108, 194, '6f86a2', 2)
  line(160, 181 - tilt, 184, 173 - tilt * 2, INK, 5)
  line(170, 179 - tilt, 184, 174 - tilt * 2, 'b46a4a', 3)

  // fryer: baskets dunk and bubble
  for (const [k, a] of [
    [0, 452],
    [1, 536],
  ]) {
    const lift = Math.round(
      Math.max(0, Math.sin(t * (1.2 + rush * 0.8) + k * 2.6)) * 9,
    )
    for (let i = 0; i < 26; i++) {
      const b = hash(i * 3 + k * 50 + Math.floor(t * 12 + i))
      rect(
        a + 4 + hash(i + k * 31) * 66,
        184 + b * 11,
        1 + b * 3,
        1 + b * 2,
        b > 0.5 ? 'ffd47a' : 'f0962f',
      )
    }
    for (let i = 0; i < 22; i++) {
      const cx = a + 10 + i * 2.5,
        ch = 6 + hash(i + k * 9) * 9
      rect(
        cx,
        188 - ch - lift,
        3,
        ch,
        pick(['ffd047', 'f4b451', 'ffe59a'], i + k * 4),
      )
      rect(cx + 2, 188 - ch - lift, 1, ch, 'd9872f')
    }
    rect(a + 7, 184 - lift, 60, 1, 'eef5f8')
    for (let i = 0; i < 16; i++)
      rect(a + 7 + i * 4, 184 - lift, 1, 10, 'c5d3df')
    rect(a + 7, 189 - lift, 60, 1, '9db2c6')
    rect(a + 2, 192, 72, 5, 'c96f1cdd')
    line(a + 66, 184 - lift, a + 80, 176 - lift, INK, 3)
    text(
      String(Math.max(0, 59 - (Math.floor(t * 7 + k * 23) % 60))).padStart(
        2,
        '0',
      ),
      a + 15,
      207,
      'ff6024',
    )
  }

  const world = g
  use(art.mist.getContext('2d'))
  g.clearRect(0, 0, W, H)
  steam(120, 172, 60, 84, 7 + Math.round(rush * 11), t, 11)
  steam(490, 172, 60, 80, 7 + Math.round(rush * 10), t, 47)
  steam(574, 172, 60, 80, 7 + Math.round(rush * 10), t, 83)
  use(world)
  g.globalAlpha = 0.2
  g.drawImage(art.mist, 0, 0)
  g.drawImage(art.mist, 0, 3)
  g.globalAlpha = 1

  cat(228, 236, t, rush)
  // salt, vinegar, curry tubs
  rect(390, 208, 11, 26, INK)
  rect(391, 211, 9, 22, '7a3a24')
  rect(391, 211, 3, 22, 'b46a4a')
  rect(393, 203, 5, 8, CREAM)
  rect(391, 219, 9, 6, 'fff1ca')
  rect(405, 214, 11, 20, INK)
  rect(406, 217, 9, 16, 'dfeaf0')
  rect(406, 214, 9, 4, '9fb6c6')
  text('S', 408, 221, INK)
  for (let i = 0; i < 3; i++) {
    rect(420, 226 - i * 8, 19, 8, INK)
    rect(421, 227 - i * 8, 17, 6, 'e99a2c')
    rect(421, 227 - i * 8, 17, 2, 'fff1ca')
  }

  // spent dockets in the air and drifting down over the counter
  const flying = []
  for (const p of flights) {
    const age = t - p.at - p.print
    if (age < 0) continue
    if (p.i < RAIL) {
      const k = age / 0.45
      if (k < 1)
        flying.push([
          mix(320, 240 + ((p.i * 7) % RAIL) * 25.2, ease(k)),
          mix(158, 87, k) - Math.sin(k * Math.PI) * 22,
          (1 - k) * 5 * (p.i % 2 ? 1 : -1),
          p.i,
        ])
    }
    if (p.i >= 4) {
      // the printer throws doubles once it loses the run of itself
      const s = p.i * 17,
        floor = 240 + hash(s + 2) * 12,
        vy = 120 + hash(s) * 95,
        gy = 210
      const land = (vy + Math.sqrt(vy * vy + 2 * gy * (floor - 158))) / gy,
        a = Math.min(age, land)
      flying.push([
        320 + (hash(s + 1) - 0.5) * 460 * a,
        158 - vy * a + (gy * a * a) / 2,
        a < land ? a * (4 + hash(s) * 6) * (p.i % 2 ? 1 : -1) : hash(s + 6) * 3,
        p.i,
        a >= land,
      ])
    }
  }
  for (const [x, y, turn, i, down] of flying)
    if (down) docket(x, y, 19, 11, Math.sin(turn) * 0.3, i)
  // paper climbing out of the printer
  const now = flights.findLast((p) => t >= p.at && t < p.at + p.print)
  if (now) {
    const out = (Math.ceil(((t - now.at) / now.print) * 9) / 9) * 30
    rect(308, SLOT - out, 24, out, INK)
    rect(309, SLOT - out + 1, 22, out, CREAM)
    for (let k = 4; k < out; k += 4)
      rect(
        312,
        SLOT - out + k,
        k === 4 ? 14 : 8 + hash(k + now.i) * 8,
        2,
        k === 4 ? INK : '8996a5',
      )
  }
  printer(t, rush, !!now || (t > 5.35 && t < 6))
  for (const [x, y, turn, i, down] of flying)
    if (!down)
      docket(
        x,
        y,
        18,
        25 * (0.55 + 0.45 * Math.abs(Math.cos(turn * 0.7))),
        turn,
        i,
      )

  // conveyor
  const run = belt(t)
  rect(0, 280, W, 12, '2a3b57')
  rect(0, 280, W, 1, '6f86a2')
  for (let a = -(run % 16); a < W; a += 16) {
    rect(a, 281, 2, 11, '1a2942')
    rect(a + 2, 281, 1, 11, '465b7b')
  }
  rect(0, 292, W, 12, '0b1628')
  for (let i = 0; i < 28; i++) {
    const a = i * 24 + 6,
      r = run / 5
    oval(a, 298, 4, 4, '7890ac')
    rect(a + Math.cos(r) * 2, 298 - Math.sin(r) * 2, 2, 2, INK)
  }
  for (const b of BAGS) {
    const x = 690 - (run - b.at) // travels right to left
    if (x < -45 || x > W + 45) continue
    const hop = Math.abs(Math.sin(t * 11 + b.i * 2)) * rush * 2.2
    rect(x - 17, 287, 36, 2, '0b162888')
    const h = bag(x, 288 - hop, b.i)
    if (b.at < 110 || hash(b.i + 200) < 0.35) continue
    const h2 = bag(x + (hash(b.i) - 0.5) * 6, 288 - h - hop * 1.8, b.i + 300)
    if (b.at > 400 && hash(b.i + 90) > 0.5)
      bag(x + (hash(b.i + 8) - 0.5) * 9, 288 - h - h2 - hop * 2.6, b.i + 500)
  }
}

// ---------------------------------------------------------------- order 1840
function ticketArt() {
  // 220x255, shown at exactly 2x
  const w = 220,
    h = 255
  rect(0, 4, w, h - 8, 'fffaf0')
  for (let x = 0; x < w; x += 10) {
    poly(
      [
        [x, 5],
        [x + 5, 0],
        [x + 10, 5],
      ],
      CREAM,
    )
    poly(
      [
        [x, h - 5],
        [x + 10, h - 5],
        [x + 5, h],
      ],
      CREAM,
    )
  }
  rect(w - 3, 5, 3, h - 10, 'f0dfc6')
  text('WATERFORD', 18, 15, INK)
  text('FRI 23;47', w - 18 - width('FRI 23;47'), 15, INK)
  for (let x = 18; x < w - 18; x += 6) rect(x, 28, 3, 1, INK)
  text('ORDER', (w - width('ORDER', 4)) / 2, 38, INK, 4)
  text('1840', (w - width('1840', 8)) / 2, 74, ORANGE, 8)
  rect(18, 140, w - 36, 3, INK)
  text('1x SPICE BAG', 18, 154, INK, 2)
  text('1x CHIPS', 18, 180, INK, 2)
  // spice bag
  const a = 177
  rect(a, 150, 25, 22, INK)
  rect(a + 1, 151, 23, 20, 'e0a56c')
  rect(a + 1, 151, 3, 20, 'f6cf91')
  rect(a + 20, 151, 4, 20, 'b06d4c')
  for (let i = 0; i < 6; i++)
    rect(
      a + 2 + i * 4,
      147 + (i % 2) * 2,
      3,
      5,
      ['ffb345', 'e74b19', '5cbc64'][i % 3],
    )
  oval(a + 12, 162, 5, 5, ORANGE)
  rect(a + 10, 161, 5, 2, CREAM)
  // chips
  for (let i = 0; i < 6; i++) {
    rect(a + 2 + i * 4, 177 + ((i * 5) % 4), 3, 12, 'ffc23c')
    rect(a + 4 + i * 4, 177 + ((i * 5) % 4), 1, 12, 'd9872f')
  }
  poly(
    [
      [a, 185],
      [a + 25, 185],
      [a + 21, 199],
      [a + 4, 199],
    ],
    INK,
  )
  poly(
    [
      [a + 2, 186],
      [a + 23, 186],
      [a + 20, 198],
      [a + 5, 198],
    ],
    ORANGE,
  )
  for (let x = 18; x < w - 18; x += 6) rect(x, 207, 3, 1, INK)
  for (let x = 40, i = 0; x < 180; i++) {
    const bar = 1 + Math.floor(hash(i + 5) * 3)
    rect(x, 216, bar, 24, INK)
    x += bar + 1 + Math.floor(hash(i + 77) * 3)
  }
}

let art // built once: static room, ticket, and scratch surfaces
function prepare() {
  const big = createCanvas(880, 1020),
    b = big.getContext('2d')
  b.imageSmoothingEnabled = false
  b.drawImage(ticket(), 0, 0, 880, 1020)
  return {
    room: layer(W, H, room),
    big,
    world: createCanvas(W, H),
    mist: createCanvas(W, H),
    crisp: createCanvas(2600, 1480),
  }
}

export const ticket = () => layer(220, 255, ticketArt)
export function counter(ctx, t, bare = false) {
  art ??= prepare()
  t = clamp(t, 0, 8)
  // the whole kitchen slows to a crawl once 1840 appears
  const s = Math.max(0, t - 5.45),
    time = Math.min(t, 5.45) + 0.1 * s + 0.4 * (1 - Math.exp(-s * 2.2))
  use(art.world.getContext('2d'))
  g.drawImage(art.room, 0, 0)
  kitchen(time)

  // camera: a slow creep, some shake, then the push to the ticket
  const push = ease(step(t, ...PUSH)),
    rush = clamp(t / 5.2) ** 3 * (1 - step(t, 5.4, 5.8))
  const creep = 1 + 0.035 * clamp(t / PUSH[0])
  const zoom = 2 * creep * (10 / (2 * creep)) ** push
  const focus = (1 / zoom - 1 / (2 * creep)) / (1 / 10 - 1 / (2 * creep))
  const vw = 1280 / zoom,
    vh = 720 / zoom
  const shake = (n) => (hash(Math.floor(t * 24) + n) - 0.5) * 2.4 * rush
  const left = clamp(mix(320, HERO.x, focus) - vw / 2 + shake(1), 0, W - vw)
  const top = clamp(mix(180, HERO.y, focus) - vh / 2 + shake(900), 0, H - vh)

  // enlarge by whole pixels first, then settle to size: even, crisp pixels
  const k = Math.ceil(zoom - 1e-6),
    x0 = Math.floor(left),
    y0 = Math.floor(top)
  const cw = Math.min(W - x0, Math.ceil(vw) + 1),
    ch = Math.min(H - y0, Math.ceil(vh) + 1)
  const c = art.crisp.getContext('2d')
  c.imageSmoothingEnabled = false
  c.drawImage(art.world, x0, y0, cw, ch, 0, 0, cw * k, ch * k)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#' + INK
  ctx.fillRect(0, 0, 1280, 720)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    art.crisp,
    (left - x0) * k,
    (top - y0) * k,
    vw * k,
    vh * k,
    0,
    0,
    1280,
    720,
  )

  // night falls off at the edges, then over everything but the order
  const edge = ctx.createRadialGradient(640, 330, 320, 640, 360, 800)
  edge.addColorStop(0, '#0b162800')
  edge.addColorStop(1, '#0b162890')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, 1280, 720)
  const hush = ease(step(t, 5.5, 6.9))
  ctx.fillStyle = '#0b1628' + alpha(hush * 0.62)
  ctx.fillRect(0, 0, 1280, 720)

  const out = Math.ceil(step(t, 5.38, 5.95) * 17) / 17 // chugs out line by line
  if (out > 0 && !bare) {
    const w = HERO.w * zoom,
      h = HERO.h * zoom
    const x = (HERO.x - HERO.w / 2 - left) * zoom,
      slot = (SLOT - top) * zoom,
      y = slot - h * out
    const glow = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      w * 0.3,
      x + w / 2,
      y + h / 2,
      w * 1.35,
    )
    glow.addColorStop(0, '#ffb56b' + alpha(0.42 * hush))
    glow.addColorStop(1, '#ff602400')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1280, 720)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, 1280, slot)
    ctx.clip()
    ctx.fillStyle = '#07101f88'
    ctx.fillRect(x + zoom * 0.8, y + zoom * 1.1, w, h)
    ctx.drawImage(art.big, x, y, w, h)
    ctx.restore()
  }
  ctx.restore()
}
