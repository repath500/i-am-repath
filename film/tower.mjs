// Scene: Leemer Group goes up one storey at a time, and each storey is a product
// doing its job. y runs upwards from the street at 0.
import {
  INK, CREAM, ORANGE, g, clamp, mix, ease, step, hash, pick, rect, oval, poly, line, blend, text, centred, width, layer, shoot, track, back, person, tick, art, rocket, envelope, catBack, RAY,
} from './pixel.mjs'
import { T, LANDS } from './timeline.mjs'
import { TILT, LIFTOFF } from './lab.mjs'

const X = 100, // building left
  BW = 440,
  FH = 206, // storey height
  L = T.tower
const floorTop = (i) => -(i + 1) * FH
const plaque = (str, x, y, c) => {
  const w = width(str, 2) + 16
  rect(x, y, w, 26, INK)
  rect(x + 2, y + 2, w - 4, 22, c)
  rect(x + 2, y + 2, w - 4, 1, blend(c, 'ffffff', 0.5))
  text(str, x + 8, y + 7, CREAM, 2)
}
function shell(wall, dark, accent) {
  rect(0, 0, BW, FH, INK)
  for (let y = 8; y < FH - 10; y++) rect(8, y, BW - 16, 1, blend(wall, dark, y / FH))
  for (let x = 8; x < BW - 8; x += 26) rect(x, 8, 1, FH - 18, 'ffffff0a')
  rect(0, 0, BW, 8, INK)
  rect(2, 2, BW - 4, 4, accent)
  rect(2, 2, BW - 4, 1, blend(accent, 'ffffff', 0.5))
  rect(8, FH - 14, BW - 16, 10, blend(dark, 'd17a50', 0.55))
  rect(8, FH - 14, BW - 16, 1, 'ffc588')
  for (const x of [0, BW - 8]) {
    rect(x + 2, 8, 4, FH - 8, 'a95c43')
    for (let y = 12; y < FH; y += 10) rect(x + 2, y, 4, 1, '6f3a35')
  }
  // pendant lamps
  for (const x of [220, 385]) {
    line(x, 8, x, 24, INK)
    poly([[x - 9, 32], [x - 4, 24], [x + 5, 24], [x + 10, 32]], ORANGE)
    poly([[x - 8, 33], [x + 9, 33], [x + 60, FH - 14], [x - 60, FH - 14]], 'ffe5b60e')
  }
}

// ---------------------------------------------------------------- Critique
const DIFF = Array.from({ length: 60 }, (_, i) => ({
  k: pick(['+', '+', ' ', '-', ' '], i * 3 + 1),
  ind: Math.floor(hash(i + 5) * 4) * 8,
  w: [30 + hash(i) * 40, 14 + hash(i + 80) * 44],
}))
const BUG = 11
function critique(t, r) {
  // t: seconds since the storey landed
  const scroll = Math.min(t * 34, 52) + 0,
    found = t > 1.25,
    fixed = t > 1.9
  rect(116, 40, 206, 130, INK)
  rect(118, 42, 202, 126, '0f1d33')
  g.save()
  g.beginPath()
  g.rect(118, 42, 202, 126)
  g.clip()
  DIFF.forEach((d, i) => {
    const y = 50 + i * 13 - scroll
    if (y < 30 || y > 172) return
    const bug = i === BUG
    const col = bug ? (fixed ? '5fe0a0' : 'ff6543') : { '+': '5fe0a0', '-': 'ff8a6b', ' ': '7f94b8' }[d.k]
    if (bug || d.k !== ' ') rect(118, y - 2, 202, 12, bug ? (fixed ? '1f6a4c' : found ? '8a2a1c' : '1c4a3c') : d.k === '+' ? '16392f' : '3a2028')
    text(bug ? (fixed ? '+' : '-') : d.k, 122, y, col)
    rect(134 + d.ind, y + 2, d.w[0], 4, col)
    rect(138 + d.ind + d.w[0], y + 2, d.w[1], 4, blend(col, INK, 0.35))
  })
  g.restore()
  const by = 50 + BUG * 13 - 52
  // the agent that says it is finished
  const bx = 372
  rect(bx - 14, 160, 9, 32, INK)
  rect(bx + 6, 160, 9, 32, INK)
  rect(bx - 24, 112, 48, 52, INK)
  rect(bx - 22, 114, 44, 48, '9fb6c6')
  rect(bx - 22, 114, 44, 3, 'ffffff')
  rect(bx + 14, 117, 8, 45, '6f86a2')
  rect(bx - 16, 122, 32, 18, INK)
  const wide = found && !fixed
  for (const s of [-8, 5]) rect(bx + s, wide ? 126 : 129, 5, wide ? 9 : 4, wide ? 'ffb345' : '66d9f6')
  rect(bx - 10, 147, 20, 4, '52677f')
  rect(bx - 1, 104, 3, 8, INK)
  oval(bx, 102, 3, 3, wide ? 'ff6543' : '5fe0a0')
  const say = t < 0.35 ? '' : found ? (fixed ? 'OK!' : '...') : 'DONE!'
  if (say) {
    const w = width(say, 2) + 12
    rect(bx - w / 2, 66, w, 24, INK)
    rect(bx - w / 2 + 1, 67, w - 2, 22, CREAM)
    poly([[bx - 4, 88], [bx + 6, 88], [bx, 97]], CREAM)
    centred(say, bx + 1, 71, fixed ? '2f8a5c' : INK, 2)
  }
  // Ray and the big lens
  const k = ease(step(t, 0.2, 1.2)),
    lx = mix(126, 190, k) + (found ? 0 : Math.sin(t * 7) * 5),
    ly = mix(70, by + 4, k)
  person(74, 190, { ...RAY, lean: 4, nod: found ? -1 : 0, happy: fixed, hands: [[17, 4], [24, -4]] }, r)
  line(101, 141, lx - 14, ly + 14, INK, 6)
  line(101, 141, lx - 14, ly + 14, 'eb6338', 3)
  oval(lx, ly, 25, 25, INK)
  oval(lx, ly, 22, 22, '66bef6')
  oval(lx, ly, 20, 20, found ? (fixed ? '1f6a4c' : '5c2430') : '1b3558')
  if (found && !fixed) {
    // the bug itself
    const w = Math.round(Math.sin(t * 40))
    for (const s of [-1, 1]) for (let j = -1; j < 2; j++) line(lx, ly + j * 4, lx + s * 12, ly + j * 7 + w * s, INK, 2)
    oval(lx, ly, 7, 9, INK)
    oval(lx, ly + 1, 5, 7, 'ff6543')
    rect(lx, ly - 5, 1, 13, INK)
    oval(lx, ly - 8, 4, 3, INK)
  } else if (fixed) tick(lx - 12, ly - 8, '8df4bf', 3)
  else for (let i = 0; i < 4; i++) rect(lx - 14, ly - 12 + i * 7, 14 + hash(i + Math.floor(t * 8)) * 14, 4, '5fe0a0')
  line(lx - 13, ly - 6, lx - 6, ly - 14, 'ffffff', 2)
}

// ---------------------------------------------------------------- Founder2
const FOUNDER = { skin: 'b9713f', hair: '2a1c22', style: 'long', top: '2f9a94', lit: '7fe0d0', dark: '1d5f66', legs: '43365c', shoes: CREAM, id: 4 }
function founder(t, r) {
  rect(96, 40, 300, 108, INK)
  rect(99, 43, 294, 102, 'c98f5e')
  for (let i = 0; i < 160; i++) rect(100 + hash(i) * 290, 44 + hash(i + 300) * 99, 2, 1, 'b07848')
  const cards = [['IDEA', 116], ['TEST', 210], ['LEARN', 304]]
  // string between the pins
  for (let i = 0; i < 2; i++) {
    const k = clamp((t - 0.75 - i * 0.6) / 0.35)
    for (let j = 0; j <= 40 * k; j++) rect(cards[i][1] + 38 + j * 2.35, 54 + Math.sin((j / 40) * Math.PI) * 9, 2, 2, 'e74b19')
  }
  cards.forEach(([name, x], i) => {
    const k = clamp((t - 0.15 - i * 0.6) / 0.28)
    if (!k) return
    const s = back(k),
      w = 74 * s,
      h = 80 * s,
      cx = x + 37,
      cy = 94
    rect(cx - w / 2 + 3, cy - h / 2 + 4, w, h, '7a4a30')
    rect(cx - w / 2, cy - h / 2, w, h, CREAM)
    if (k < 1) return
    rect(x, 54, 74, 13, ['ffb345', '66bef6', '5cbc64'][i])
    centred(name, cx, 57, INK)
    oval(cx, 53, 3, 3, 'e74b19')
    const a = t - 0.45 - i * 0.6
    if (i === 0) {
      const on = Math.floor(a * 7) !== 1
      if (on) for (let j = 0; j < 8; j++) line(cx + Math.cos(j * 0.785) * 18, 95 + Math.sin(j * 0.785) * 18, cx + Math.cos(j * 0.785) * 23, 95 + Math.sin(j * 0.785) * 23, 'ffb345', 2)
      oval(cx, 94, 12, 12, INK)
      oval(cx, 94, 10, 10, on ? 'ffd047' : 'd9d2c4')
      oval(cx - 3, 91, 4, 4, on ? 'fff6dc' : 'eee8dc')
      rect(cx - 5, 105, 11, 8, INK)
      rect(cx - 4, 107, 9, 2, 'c5d3df')
    } else if (i === 1) {
      rect(x + 8, 73, 58, 52, INK)
      rect(x + 9, 74, 56, 50, 'e4f2fa')
      rect(x + 9, 74, 56, 7, '35507c')
      rect(x + 14, 86, 34, 5, INK)
      rect(x + 14, 94, 44, 2, '8aa0b8')
      rect(x + 14, 98, 38, 2, '8aa0b8')
      const click = a > 0.55
      rect(x + 14, 106, 28, 11, click ? '2f8a5c' : ORANGE)
      if (click) tick(x + 24, 108, CREAM)
      const cxx = mix(x + 62, x + 34, ease(clamp(a / 0.5))),
        cyy = mix(124, 113, ease(clamp(a / 0.5)))
      poly([[cxx, cyy], [cxx + 10, cyy + 8], [cxx + 5, cyy + 9], [cxx + 3, cyy + 14]], INK)
      poly([[cxx + 1, cyy + 2], [cxx + 7, cyy + 7], [cxx + 3, cyy + 8]], CREAM)
    } else
      for (let j = 0; j < 4; j++) {
        rect(x + 10, 74 + j * 13, 9, 9, INK)
        rect(x + 11, 75 + j * 13, 7, 7, CREAM)
        if (a > 0.15 + j * 0.17) tick(x + 11, 75 + j * 13, '2f8a5c')
        rect(x + 24, 77 + j * 13, 40 - hash(j) * 18, 3, a > 0.15 + j * 0.17 ? INK : 'b9c4cf')
      }
  })
  // one founder, one desk, one plant
  const k = clamp((t - 0.1) / 1.9),
    x = mix(70, 268, ease(k)),
    move = k > 0.08 && k < 0.92
  person(x, 190, { ...FOUNDER, happy: t > 1.7, bob: move ? -Math.abs(Math.sin(t * 13)) : 0, feet: move ? [[-Math.sin(t * 13) * 9, 0], [Math.sin(t * 13) * 9, 0]] : undefined, hands: [[4, 20], move ? [15, -19] : [16, -20]] }, r)
  rect(326, 164, 84, 6, INK)
  rect(327, 165, 82, 4, 'd17a50')
  for (const a of [334, 398]) rect(a, 170, 5, 22, INK)
  rect(346, 144, 36, 21, INK)
  rect(348, 146, 32, 17, '9ad8ff')
  rect(340, 162, 46, 3, '52677f')
  rect(392, 154, 9, 11, 'e74b19')
  poly([[30, 192], [26, 170], [52, 170], [48, 192]], ORANGE)
  for (const [a, b] of [[-14, -20], [-5, -32], [7, -30], [15, -17]]) {
    line(39, 170, 39 + a, 170 + b, '2f7d52', 3)
    oval(39 + a, 170 + b, 6, 5, '5cbc64')
  }
}

// ---------------------------------------------------------------- DáilDex
function sheet(x, y, a, hot) {
  const at = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]
  const q = (x1, y1, x2, y2, c) => poly([at(x1, y1), at(x2, y1), at(x2, y2), at(x1, y2)], c)
  q(-11, -14, 11, 14, INK)
  q(-10, -13, 10, 13, hot ? 'ffe0a0' : CREAM)
  q(-7, -10, 2, -7, hot ? ORANGE : INK)
  for (let i = 0; i < 4; i++) q(-7, -4 + i * 4, 7 - (i % 3) * 3, -2 + i * 4, hot ? 'd98a3a' : 'a7bac5')
}
function daildex(t, r) {
  // shelves of the record
  for (let s = 0; s < 3; s++) {
    for (let i = 0, x = 14; x < 124; i++) {
      const w = 6 + Math.floor(hash(i + s * 40) * 5),
        h = 27 + Math.floor(hash(i * 3 + s) * 8),
        c = pick(['2f6a52', '7a3b32', '35507c', 'a8743c'], i + s * 7)
      rect(x, 88 + s * 42 - h, w, h, INK)
      rect(x + 1, 89 + s * 42 - h, w - 2, h - 1, c)
      rect(x + 1, 94 + s * 42 - h, w - 2, 2, 'ffcf7a')
      x += w
    }
    rect(12, 88 + s * 42, 116, 5, INK)
    rect(13, 89 + s * 42, 114, 2, 'd17a50')
  }
  // the machine
  const bump = Math.sin(t * 30) * (t < 2.2 ? 1 : 0)
  // records pour from a chute in the ceiling
  poly([[186, 8], [256, 8], [246, 35], [196, 35]], INK)
  for (let i = 0; i < 22; i++) {
    const age = t - 0.1 - i * 0.1
    if (age < 0) continue
    const y = 14 + age * 80 + age * age * 90
    if (y < 92) sheet(221 + Math.sin(i * 2.4) * 24 * (1 - y / 130), y, Math.sin(i + age * 5) * 0.8, i === 9)
  }
  const by = Math.round(bump)
  poly([[172, 84 + by], [270, 84 + by], [250, 116 + by], [192, 116 + by]], INK)
  poly([[177, 87 + by], [265, 87 + by], [247, 114 + by], [195, 114 + by]], '9fb6c6')
  rect(176, 112 + by, 92, 80 - by, INK)
  rect(178, 114 + by, 88, 76 - by, 'e2683a')
  rect(178, 114 + by, 88, 3, 'ffb05c')
  rect(256, 117 + by, 10, 73 - by, 'b9442b')
  oval(208, 146, 20, 20, INK)
  oval(208, 146, 17, 17, 'dff3ff')
  const look = t > 1.35 && t < 2 ? 6 : Math.sin(t * 5) * 7
  oval(208 + look, 146, 7, 8, '35507c')
  oval(208 + look, 145, 3, 4, INK)
  rect(234, 134, 18, 9, INK)
  rect(236, 136, 14, 5, t > 1.35 ? '8df4bf' : '52677f')
  rect(234, 150, 18, 22, 'b9442b')
  for (let i = 0; i < 4; i++) rect(236, 152 + i * 5, 14, 2, INK)
  // out comes the one that matters
  rect(268, 176, 164, 8, INK)
  for (let a = (t * 60) % 10; a < 160; a += 10) rect(270 + a, 177, 5, 3, '6f86a2')
  for (let i = 0; i < 6; i++) oval(280 + i * 28, 187, 4, 4, '7890ac')
  // the window it leaves by
  rect(374, 50, 54, 88, INK)
  rect(376, 52, 50, 84, 'a95c43')
  rect(379, 55, 44, 78, 'ffc9a0')
  rect(379, 100, 44, 33, 'ff9f7a')
  rect(370, 136, 60, 5, 'd17a50')
  // a voter's question, pinned to the wall
  rect(284, 48, 80, 38, INK)
  rect(285, 49, 78, 36, CREAM)
  text('HOW DID', 291, 54, INK)
  text('MY TD', 291, 64, ORANGE)
  text('VOTE?', 291, 74, INK)
  const k = t - 1.45
  if (k > 0 && t < 2.62) {
    const x = 282 + Math.min(k, 0.75) * 104,
      fold = clamp((k - 0.35) / 0.3)
    if (fold < 1) sheet(x, 162, 0, true)
    else {
      const f = clamp((k - 0.8) / 0.36)
      envelope(mix(x, 402, f), mix(165, 92, f) - Math.sin(f * Math.PI) * 16, 30, 20, -0.35 * f)
    }
  }
}

const FLOORS = [
  { name: 'CRITIQUE', c: '2f7d6a', wall: ['24565c', '173846'], accent: '5fe0a0', draw: critique },
  { name: 'FOUNDER2', c: 'c2551f', wall: ['6a4470', '3f2c58'], accent: 'ffb345', draw: founder },
  { name: 'DÁILDEX', c: '35507c', wall: ['3a5c86', '223a62'], accent: '66bef6', draw: daildex },
]
const SKY = [
  ['1b2450', '3f3d78', '7a5688'],
  ['3c4a8c', 'b56f98', 'ffb08a'],
  ['5a8fd6', 'f2a9a0', 'ffd9a0'],
]
const LETTERS = 'LEEMER GROUP'
let shells
export function tower(ctx, t) {
  shells ??= FLOORS.map((f) => layer(BW, FH, () => shell(...f.wall, f.accent)))
  const r = t - L
  const cy = track(t, [[L, -92], [L + 0.95, -96], [L + 3.6, -100], [L + 4.5, -100 - FH], [L + 6.5, -104 - FH], [L + 7.4, -100 - FH * 2], [L + 9.6, -104 - FH * 2], [L + 10.7, -FH * 3 - 78]]),
    zoom = track(t, [[L, 1.12], [L + 1.4, 1.2], [L + 3.6, 1.34], [L + 4.5, 1.22], [L + 6.5, 1.34], [L + 7.4, 1.22], [L + 9.4, 1.32], [L + 10.7, 1.06], [T.pitch, 1.02]])
  const thud = LANDS.reduce((a, at) => a + (t > at ? Math.exp(-(t - at) * 9) * Math.sin((t - at) * 60) * 4 : 0), 0)
  shoot(ctx, { x: 320, y: cy + thud, zoom }, () => {
    // dawn, one colour at a time
    const p = clamp(r / 9) * 1.999,
      a = SKY[Math.floor(p)],
      b = SKY[Math.floor(p) + 1],
      top = cy - 184
    const s = [0, 1, 2].map((i) => blend(a[i], b[i], p % 1))
    for (let i = 0; i < 372; i += 2) rect(-10, top + i, 660, 2, i < 186 ? blend(s[0], s[1], i / 186) : blend(s[1], s[2], (i - 186) / 186))
    for (let i = 0; i < 50; i++) if (hash(i + Math.floor(t * 3)) > 0.2) rect(hash(i) * 640, top + hash(i + 70) * 260, 1, 1, 'fff6dc' + (p < 0.9 ? 'dd' : '44'))
    g.globalAlpha = 0.55
    g.drawImage(art.clouds, -5 - r * 4, top - 40 + (cy + 92) * -0.25 - 120, 700, 360)
    g.drawImage(art.clouds, -20 - r * 7, top + 230 + (cy + 92) * -0.45 - 250, 760, 380)
    g.globalAlpha = 1
    // town falls away below
    const ty = -262 + (cy + 92) * 0.72
    if (ty > -700) g.drawImage(art.town, 0, 0, 640, 272, 0, ty, 640, 272)
    rect(-10, 0, 660, 200, '1b2540')
    rect(-10, 0, 660, 3, '6f7fa8')
    for (let i = 0; i < 12; i++) rect(i * 60 - 20, 12, 34, 4, 'ffcf7a')
    // scaffolding
    for (const x of [X - 22, X + BW + 18]) {
      const h = FH * 3 * clamp((r + 0.6) / 9)
      rect(x, -h, 4, h, INK)
      rect(x + 1, -h, 1, h, '9fb6c6')
      for (let y = 0; y < h - 30; y += 34) {
        line(x > 300 ? X + BW : x, -y, x > 300 ? x : X, -y - 30, '53708a', 2)
        rect(x > 300 ? X + BW - 2 : x - 6, -y - 34, 30, 4, 'd17a50')
      }
    }
    FLOORS.forEach((f, i) => {
      const at = LANDS[i],
        k = clamp((t - at + 0.85) / 0.85)
      if (!k) return
      const swing = 1 - k,
        dir = i % 2 ? -1 : 1,
        fx = X + dir * 760 * swing ** 1.7,
        fy = floorTop(i) - 74 * Math.sin(swing * Math.PI * 0.5) - (k < 1 ? 6 : 0)
      if (fy > cy + 200 || fy + FH < cy - 200) return
      if (t < at + 0.3) {
        // crane cables let go once it lands
        const up = Math.max(0, t - at) * 700
        for (const c of [60, BW - 60]) line(fx + c, fy - up, fx + BW / 2, fy - 130 - up, INK, 2)
        rect(fx + BW / 2, fy - 400 - up, 3, 270, INK)
        oval(fx + BW / 2 + 1, fy - 130 - up, 6, 6, 'ffb345')
      }
      g.drawImage(shells[i], Math.round(fx), Math.round(fy))
      g.save()
      g.translate(Math.round(fx), Math.round(fy))
      f.draw(t - at, r)
      plaque(f.name, 16, 14, f.c)
      g.restore()
      if (t > at && t < at + 0.55)
        for (let j = 0; j < 22; j++) {
          const q = (t - at) / 0.55,
            sd = j % 2 ? 1 : -1
          oval(320 + sd * (BW / 2 - 60 + hash(j) * 60 + q * 60), floorTop(i) + FH - q * 24 * hash(j + 3), 9 * (1 - q) + 1, 7 * (1 - q) + 1, 'e9dccb')
        }
    })
    // roof
    const roof = -FH * 3,
      on = clamp((t - LANDS[2] - 0.6) / 0.6)
    if (cy < -FH * 2 - 40 || r > 8) {
      if (on) {
        rect(X - 8, roof - 8, BW + 16, 10, INK)
        rect(X - 6, roof - 6, BW + 12, 4, 'd17a50')
        for (let i = 0; i < 9; i++) line(X + 58 + i * 40, roof - 8, X + 58 + i * 40, roof - 30, INK, 3)
        rect(X + 40, roof - 32, BW - 80, 4, INK)
        for (const [i, ch] of [...LETTERS].entries()) {
          const lit = t > L + 9.75 + i * 0.075,
            flick = t < L + 9.95 + i * 0.075 && hash(i + Math.floor(t * 30)) > 0.5,
            x = 320 - width(LETTERS, 5) / 2 + i * 30
          if (ch === ' ') continue
          text(ch, x + 3, roof - 67, INK, 5)
          text(ch, x + 1, roof - 69, INK, 5)
          text(ch, x, roof - 70, lit && !flick ? ORANGE : '53607f', 5)
          if (lit && !flick) for (let q = 0; q < 3; q++) oval(x + 12, roof - 52, 24 - q * 6, 26 - q * 6, 'ffb3451a')
        }
        person(X + 20, roof - 8, { ...RAY, happy: true, hands: [[6, 20], [13 + Math.sin(t * 11) * 4, -20]] }, t)
        catBack(X + BW - 40, roof - 32)
      }
    }
    // the rocket shows the way up
    if (r < 1.7 && t >= TILT[1]) {
      const ry = climb(r, cy)
      for (let i = 0; i < 16; i++) oval(320 + Math.sin(i * 2.2) * (3 + i), ry + 24 + i * 13, 4 + i * 0.8, 4 + i * 0.8, blend('ffd9a8', 'e9e4ee', i / 16))
      rocket(320 + Math.sin(t * 30), ry, 2.2, 1, t)
    }
    // the letter leaves the building
    const e = t - LANDS[2] - 2.55
    if (e > 0) {
      const k = clamp(e / (T.pitch - LANDS[2] - 2.55)),
        [x, y, s] = letterPath(k)
      envelope(x, y, 32 * s + 1, 22 * s + 1, Math.sin(k * 8) * 0.3 - 0.2)
    }
  })
  const glow = ctx.createLinearGradient(0, 0, 0, 720)
  glow.addColorStop(0, '#0b162800')
  glow.addColorStop(1, '#0b162838')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 1280, 720)
}
const climb = (r, cy) => mix(cy + 150, cy - 330, ease(step(r, -0.35, 1.7)))
// the rocket belongs to neither world while the camera tilts between them
export function rocketBetween(ctx, t) {
  const k = ease(step(t, ...TILT)),
    end = 360 + (climb(TILT[1] - L, 0)) * 2 * 1.13
  shoot(ctx, { zoom: 1.2 }, () => {
    const x = 320 + (mix(LIFTOFF.x, 640, k) - 640) / 2.4,
      y = 180 + (mix(LIFTOFF.y, end, k) - 360) / 2.4
    for (let i = 0; i < 14; i++) oval(x + Math.sin(i * 2.2) * (3 + i * 0.5), y + 24 + i * 12, 4 + i * 0.7, 4 + i * 0.7, blend('ffd9a8', 'e9e4ee', i / 14))
    rocket(x + Math.sin(t * 30), y, 2.2, 1, t)
  })
}
function letterPath(k) {
  const y0 = floorTop(2) + 92,
    y1 = -FH * 3 - 78 - 112 // where the ball will be
  return [
    mix(502, 320, k) + Math.sin(k * Math.PI) * 110,
    mix(y0, y1, 1 - (1 - k) ** 1.6),
    k < 0.4 ? 1 + k * 0.9 : mix(1.36, 0.07, ease((k - 0.4) / 0.6)),
  ]
}
