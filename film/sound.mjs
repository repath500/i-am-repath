// Every sound is synthesised here from noise and sine waves. There is no music:
// ambiences, machines and small physical noises, timed from timeline.mjs.
import { writeFileSync } from 'node:fs'
import { T, ORDERS, TESTS, LANDS, KICKS, GOAL } from './timeline.mjs'

const rate = 48000,
  TAU = Math.PI * 2
export function sound(path) {
  const N = Math.ceil(rate * T.end),
    L = new Float32Array(N),
    R = new Float32Array(N),
    room = new Float32Array(N) // reverb send
  let seed = 12
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  const rnd = (a = 0, b = 1) => a + ((noise() + 1) / 2) * (b - a)
  const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
  const put = (i, v, pan, wet) => {
    if (i < 0 || i >= N) return
    L[i] += v * Math.min(1, 1 - pan)
    R[i] += v * Math.min(1, 1 + pan)
    room[i] += v * wet
  }
  // a knock: a falling sine and a puff of filtered noise
  function hit(at, len, amp, freq, { air = 0.5, decay = 6, pan = 0, wet = 0.12, tone = 0.35, drop = 0.23 } = {}) {
    let low = 0
    const start = Math.floor(at * rate),
      n = Math.floor(len * rate)
    for (let j = 0; j < n; j++) {
      const u = j / n,
        t = j / rate
      low += tone * (noise() - low)
      put(start + j, amp * Math.exp(-decay * u) * Math.min(1, t * 900, (1 - u) * 12) * (air * low + (1 - air) * Math.sin(TAU * freq * t * (1 - drop * u))), pan, wet)
    }
  }
  // noise through a sweeping band: whooshes, steam, cheers, tyres of air
  function sweep(at, len, amp, f0, f1, { q = 0.5, pan0 = 0, pan1 = 0, attack = 0.35, wet = 0.15, wobble = 0 } = {}) {
    let lo = 0,
      band = 0
    const start = Math.floor(at * rate),
      n = Math.floor(len * rate)
    for (let j = 0; j < n; j++) {
      const u = j / n,
        f = f0 * (f1 / f0) ** u,
        k = 2 * Math.sin((Math.PI * Math.min(f, 7500)) / rate)
      lo += k * band
      band += k * (noise() - lo - q * band)
      const env = u < attack ? (u / attack) ** 2 : ((1 - u) / (1 - attack)) ** 1.6
      put(start + j, amp * q * band * env * (1 + wobble * Math.sin(j / 1900) * Math.sin(j / 3100)), pan0 + (pan1 - pan0) * u, wet)
    }
  }
  // a small bell or beep, one note only
  function ding(at, freq, amp, len = 0.5, pan = 0, partials = [1, 2.76, 5.4]) {
    const start = Math.floor(at * rate),
      n = Math.floor(len * rate)
    for (let j = 0; j < n; j++) {
      const t = j / rate
      let v = 0
      partials.forEach((p, i) => (v += (Math.sin(TAU * freq * p * t) * Math.exp((-t * (5 + i * 6)) / len)) / (1 + i * 1.8)))
      put(start + j, amp * v * Math.min(1, t * 500, (1 - j / n) * 10), pan, 0.25)
    }
  }
  const key = (at, pan = 0, amp = 0.16) => {
    hit(at, 0.04, amp * rnd(0.8, 1.2), rnd(420, 640), { pan, tone: 0.6 })
    hit(at + 0.03, 0.04, amp * 0.7, 207, { pan })
  }

  // ------------------------------------------------ rooms, crossfaded
  const within = (t, a, z, fade = 0.5) => Math.min(ramp(t, a - fade, a + fade), 1 - ramp(t, z - fade, z + fade))
  const bed = [0, 0].map(() => ({ a: 0, b: 0, c: 0, d: 0 }))
  for (let i = 0; i < N; i++) {
    const t = i / rate
    const quay = Math.max(1 - ramp(t, 3, 4), ramp(t, T.home - 0.2, T.home + 1.4)),
      dorm = within(t, 3.7, T.pan + 1, 0.6),
      fab = within(t, T.pan + 1, T.shop - 0.1, 0.6),
      kitchen = within(t, T.shop + 0.1, T.lab + 0.3, 0.4),
      lab = within(t, T.lab + 0.4, T.tower, 0.4),
      wind = within(t, T.tower, T.pitch, 0.6),
      field = within(t, T.pitch, T.home, 0.5)
    const halt = t > T.stop && t < T.fix ? 1 - ramp(t, T.stop, T.stop + 0.5) : t >= T.fix ? ramp(t, T.fix, T.fix + 0.6) : 1
    const hum = fab * (0.012 + 0.03 * halt) * (Math.sin(TAU * 58 * t) + 0.5 * Math.sin(TAU * 116.4 * t) + 0.24 * Math.sin(TAU * 233 * t)) + lab * 0.016 * (Math.sin(TAU * 49 * t) + 0.6 * Math.sin(TAU * 98.7 * t) * (1 + 0.4 * Math.sin(t * 2.1)))
    const hush = 1 - 0.75 * ramp(t, T.shop + 5.5, T.shop + 6.8)
    const out = [0, 1].map((ch) => {
      const s = bed[ch],
        w = noise()
      s.a += 0.048 * (w - s.a) // soft
      s.b += 0.004 * (s.a - s.b) // rumble
      s.c += 0.4 * (w - s.c)
      s.d += 0.09 * (s.c - s.d)
      const hiss = s.c - s.d,
        lap = 0.61 + 0.28 * Math.sin(t * 3.2 + ch) + 0.09 * Math.sin(t * 9)
      return (
        quay * 0.34 * lap * (s.a + s.b * 3) +
        dorm * (0.1 * s.a + 0.035 * hiss) +
        fab * (0.07 * hiss * (0.5 + 0.5 * halt) + 0.5 * s.b) +
        kitchen * hush * (0.1 * hiss * (1 + 0.6 * Math.sin(t * 7 + ch * 2) * Math.sin(t * 2.3)) + 0.25 * s.a) +
        lab * (0.03 * hiss + 0.5 * s.b) +
        wind * (0.2 * s.a * (0.7 + 0.5 * Math.sin(t * 1.3 + ch)) + 0.5 * s.b) +
        field * (0.12 * s.a + 0.02 * hiss)
      )
    })
    L[i] += out[0] + hum
    R[i] += out[1] + hum
  }

  // ------------------------------------------------ quay
  const gull = (at, pan, amp) => {
    for (let k = 0; k < 3; k++) {
      const start = Math.floor((at + k * 0.24) * rate),
        n = Math.floor(0.19 * rate)
      let ph = 0
      for (let j = 0; j < n; j++) {
        const u = j / n
        ph += (TAU * (1250 - 420 * u + 260 * Math.sin(u * 3.1))) / rate
        put(start + j, amp * Math.sin(u * Math.PI) ** 1.5 * (Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.12 * noise()), pan, 0.5)
      }
    }
  }
  gull(0.7, -0.5, 0.05)
  gull(2.0, 0.4, 0.035)
  sweep(0.35, 0.5, 0.4, 300, 1100)
  sweep(2.95, 1.0, 1.0, 200, 1900, { attack: 0.75 })
  hit(3.93, 0.3, 0.4, 120)

  // ------------------------------------------------ student room
  for (const [i, at] of ORDERS.entries()) {
    const far = 1 - 0.75 * ramp(at, T.pan, T.pan + 1.2)
    ding(at, 1180, 0.085 * far, 0.34)
    hit(at + 0.36, 0.1, 0.22 * far, 320, { air: 0.85, pan: i % 2 ? 0.3 : -0.3 })
    hit(at + 0.75, 0.19, 0.4 * far, 128, { air: 0.45, pan: i % 2 ? 0.45 : -0.45 })
  }
  for (let t = 4.2; t < T.pan; t += rnd(0.09, 0.17)) if (rnd() > 0.25) key(t, 0, 0.11)
  sweep(T.pan + 0.3, 1.9, 0.75, 240, 900, { pan0: -0.5, pan1: 0.6 })
  for (let i = 0; i < 6; i++) hit(T.pan + 1 + i * 0.07, 0.1, 0.17, 700, { air: 0.95, tone: 0.7 })

  // ------------------------------------------------ fab floor
  for (let t = T.pan + 1.3; t < T.wafer + 0.7; t += 0.258) {
    if (t > T.stop && t < T.fix + 0.1) continue
    hit(t, 0.07, 0.17, 210, { pan: 0.2 })
    hit(t + 0.13, 0.05, 0.1, 330, { pan: -0.3, air: 0.7 })
  }
  for (const at of [12.2, 13.5, 17.5]) sweep(at, 0.5, 0.35, 500, 1300, { pan0: 0.3, pan1: 0.5, q: 0.25 })
  sweep(T.stop - 0.05, 0.8, 0.8, 900, 90, { attack: 0.08 })
  hit(T.stop, 0.5, 0.6, 70, { air: 0.2 })
  for (let i = 0; i < 4; i++) ding(T.stop + 0.25 + i * 0.6, 440, 0.07, 0.28, 0.2, [1, 2, 3])
  for (let t = T.stop + 0.75; t < T.fix - 0.25; t += rnd(0.06, 0.11)) key(t, -0.1, 0.18)
  hit(T.fix, 0.16, 0.62, 150)
  hit(T.fix + 0.06, 0.6, 0.5, 62, { air: 0.15 })
  sweep(T.fix + 0.05, 0.9, 0.6, 120, 1500, { attack: 0.7 })
  for (let i = 0; i < 4; i++) hit(T.fix + 0.13 * (i + 1), 0.09, 0.25, 620, { pan: -0.6 + i * 0.4 })
  sweep(T.wafer - 0.7, 0.8, 0.3, 700, 1100, { q: 0.12 })
  sweep(T.wafer + 0.25, 1.0, 0.95, 220, 2400, { attack: 0.85 })
  ding(T.wafer + 0.1, 2100, 0.03, 0.9)
  sweep(T.shop, 0.95, 0.8, 1900, 260, { attack: 0.08, pan1: -0.4 })

  // ------------------------------------------------ takeaway
  const S = T.shop
  for (let t = 0.3, gap = 0.66; t < 5.3; gap = Math.max(0.075, gap * 0.865)) {
    // same rhythm as the printer in counter.mjs
    hit(S + t, 0.16, 0.36, 178)
    for (let k = 1; k < 6; k++) hit(S + t + k * 0.012, 0.025, 0.15, 1120, { air: 0.76, tone: 0.7 })
    t += gap
  }
  for (const [at, p] of [[0.8, -0.6], [1.9, -0.6], [3.0, -0.55], [3.8, -0.6], [4.6, -0.6]]) {
    sweep(S + at, 0.7, 0.4, 2600, 4200, { pan0: p, pan1: p, attack: 0.12 })
    ding(S + at, 610, 0.03, 0.22, p, [1, 1.51, 2.3])
  }
  for (let i = 0; i < 17; i++) hit(S + 5.38 + i * 0.033, 0.06, 0.3, 700, { air: 0.57 })
  sweep(S + 5.5, 1.6, 0.5, 700, 130, { attack: 0.3 })
  hit(S + 7.04, 0.6, 0.55, 82, { air: 0.2, wet: 0.4 })

  // ------------------------------------------------ test bench
  sweep(T.lab, 0.55, 0.65, 500, 1700, { attack: 0.5 })
  hit(T.lab + 0.3, 0.1, 0.35, 420, { air: 0.9 })
  sweep(T.lab + 0.6, 0.6, 0.45, 1400, 400, { pan1: -0.5 })
  for (let i = 0; i < 3; i++) {
    sweep(T.lab + 0.75 + i * 0.22, 0.65, 0.6, 1500, 260, { attack: 0.2, pan0: -0.3 + i * 0.35, pan1: -0.3 + i * 0.35 })
    hit(T.lab + 1.3 + i * 0.22, 0.25, 0.25, 90, { air: 0.8, pan: -0.3 + i * 0.35 })
  }
  for (const [at, ch, ok] of TESTS) {
    const pan = -0.25 + ch * 0.35
    hit(at, 0.06, 0.25, 520, { pan: -0.5 })
    sweep(at, 0.3, 0.35, 700, 1900, { pan0: -0.5, pan1: pan })
    if (ok) ding(at + 0.28, 880, 0.075, 0.4, pan)
    else {
      hit(at + 0.28, 0.4, 0.5, 74, { pan, air: 0.35 })
      for (let k = 0; k < 9; k++) hit(at + 0.29 + rnd(0, 0.4), 0.03, 0.22, rnd(900, 2600), { pan, air: 0.6, tone: 0.9 })
    }
  }
  for (let t = T.walk; t < T.walk + 2.3; t += 0.19) if (t < T.walk + 1.1 || t > T.walk + 1.4) hit(t, 0.07, 0.19, 150, { air: 0.8, pan: 0.1 })
  for (let i = 0; i < 12; i++) hit(T.walk + 1.25 + i * 0.075, 0.03, 0.15, 900, { pan: -0.35, air: 0.6 })
  hit(T.walk + 1.85, 0.06, 0.3, 480)
  ding(T.walk + 2.4, 990, 0.05, 0.4)
  hit(T.walk + 2.5, 0.14, 0.55, 160)
  sweep(T.launch - 0.45, 2.6, 2.1, 90, 420, { q: 0.9, attack: 0.35, wobble: 0.4, wet: 0.2 })
  sweep(T.launch - 0.05, 1.9, 0.7, 700, 2600, { attack: 0.3 })

  // ------------------------------------------------ the building
  LANDS.forEach((at, i) => {
    sweep(at - 0.8, 0.8, 0.6, 180, 620, { attack: 0.8, pan0: i % 2 ? -0.7 : 0.7 })
    for (let k = 0; k < 9; k++) hit(at - 0.75 + k * 0.08, 0.04, 0.12, 760, { air: 0.5, pan: i % 2 ? -0.4 : 0.4 })
    hit(at, 0.7, 0.8, 58, { air: 0.3, wet: 0.3 })
    hit(at + 0.05, 0.25, 0.35, 190, { air: 0.8 })
  })
  const [A, B, C] = LANDS
  ding(A + 0.35, 740, 0.05, 0.3, 0.5, [1, 2, 3])
  for (let i = 0; i < 9; i++) hit(A + 0.2 + i * 0.1, 0.03, 0.09, 1200, { air: 0.8 })
  hit(A + 1.25, 0.3, 0.5, 96, { air: 0.25 })
  for (let i = 0; i < 12; i++) hit(A + 1.28 + i * 0.05, 0.02, 0.12, rnd(1500, 2300), { air: 0.5 })
  ding(A + 1.9, 930, 0.08, 0.6)
  for (let i = 0; i < 3; i++) {
    sweep(B + 0.05 + i * 0.6, 0.2, 0.4, 900, 1700, { pan0: -0.4 + i * 0.35, pan1: -0.4 + i * 0.35 })
    hit(B + 0.43 + i * 0.6, 0.1, 0.45, 260, { pan: -0.4 + i * 0.35 })
  }
  key(B + 1.6, 0, 0.3)
  for (let i = 0; i < 4; i++) hit(B + 1.8 + i * 0.17, 0.06, 0.2, 640, { air: 0.85, pan: 0.35 })
  for (let i = 0; i < 26; i++) hit(C + 0.1 + i * 0.1, 0.16, 0.22, 170, { air: 0.94, pan: rnd(-0.3, 0.2), tone: 0.6 })
  for (let t = C; t < C + 2.2; t += 0.21) hit(t, 0.06, 0.16, 120)
  ding(C + 1.4, 990, 0.08, 0.5, 0.1)
  hit(C + 1.95, 0.16, 0.35, 300, { air: 0.9, pan: 0.3 })
  sweep(C + 2.25, 1.3, 0.6, 500, 1500, { pan0: 0.5, pan1: 0.2, attack: 0.25 })
  for (let i = 0; i < 11; i++) if (i !== 6) hit(T.tower + 9.75 + i * 0.075, 0.09, 0.17, 1250, { air: 0.35, pan: -0.5 + i * 0.1 })

  // ------------------------------------------------ the match
  sweep(T.pitch - 0.1, 1.1, 0.5, 1700, 380, { attack: 0.5 })
  KICKS.forEach((at, i) => {
    const big = i === 3
    hit(at, big ? 0.3 : 0.17, big ? 0.95 : 0.55, big ? 92 : 128, { air: 0.3, drop: 0.5 })
    hit(at, 0.04, 0.3, 700, { air: 0.8, tone: 0.8 })
  })
  for (let t = T.pitch + 0.3; t < GOAL; t += 0.13) hit(t, 0.06, 0.12, 95, { air: 0.85, pan: rnd(-0.4, 0.4) })
  sweep(KICKS[3], 0.45, 0.5, 900, 2200, { pan1: 0.5 })
  // whistle, then the net
  for (const at of [T.pitch + 0.55]) {
    const start = Math.floor(at * rate)
    for (let j = 0; j < 0.3 * rate; j++) {
      const t = j / rate
      put(start + j, 0.035 * Math.min(1, t * 60, (0.3 - t) * 30) * Math.sin(TAU * 2350 * t + 5 * Math.sin(TAU * 32 * t)), 0.5, 0.5)
    }
  }
  sweep(GOAL, 0.4, 0.9, 2600, 700, { attack: 0.06, pan0: 0.4, pan1: 0.4 })
  // a crowd is a lot of throats: many short vowels, none in step
  sweep(T.pitch, 4.4, 0.18, 480, 720, { q: 0.35, attack: 0.85, wobble: 0.5 })
  for (let v = 0; v < 26; v++) {
    const start = Math.floor((GOAL + 0.05 + rnd(0, 0.35)) * rate),
      len = rnd(0.9, 2.1),
      f = rnd(150, 390),
      pan = rnd(-0.8, 0.8),
      n = Math.floor(len * rate),
      f1 = rnd(620, 850),
      f2 = rnd(1050, 1400)
    let ph = 0,
      l1 = 0, b1 = 0, l2 = 0, b2 = 0
    const k1 = 2 * Math.sin((Math.PI * f1) / rate),
      k2 = 2 * Math.sin((Math.PI * f2) / rate),
      vib = rnd(4, 7)
    for (let j = 0; j < n; j++) {
      const u = j / n
      ph += (f * (1 + 0.22 * Math.sin(Math.min(1, u * 2.2) * Math.PI) + 0.012 * Math.sin((TAU * vib * j) / rate))) / rate
      const src = ((ph % 1) * 2 - 1) * 0.6 + noise() * 0.5
      l1 += k1 * b1
      b1 += k1 * (src - l1 - 0.22 * b1)
      l2 += k2 * b2
      b2 += k2 * (src - l2 - 0.2 * b2)
      put(start + j, 0.0165 * Math.min(1, u * 9) * (1 - u) ** 1.3 * (b1 + 0.6 * b2), pan, 0.35)
    }
  }
  sweep(GOAL, 2.8, 0.75, 700, 900, { q: 0.4, attack: 0.12, wobble: 0.4, wet: 0.3 })
  for (let i = 0; i < 70; i++) hit(GOAL + 0.4 + rnd(0, 1) ** 0.8 * 3.4, 0.03, rnd(0.05, 0.14), rnd(900, 1500), { air: 0.9, tone: 0.7, pan: rnd(-0.8, 0.8), wet: 0.35 })
  // shutter
  hit(T.photo, 0.05, 0.6, 900, { air: 0.7, tone: 0.8 })
  hit(T.photo + 0.07, 0.07, 0.45, 520, { air: 0.7, tone: 0.7 })

  // ------------------------------------------------ home
  for (let i = 0; i < 4; i++) sweep(T.home + 0.05 + i * 0.38, 0.42, 0.42 - i * 0.05, 700, 1300, { pan0: 0.3 - i * 0.2, pan1: -0.1 - i * 0.12, attack: 0.5 })
  hit(T.home + 1.72, 0.13, 0.35, 210, { air: 0.92, pan: -0.35 })
  sweep(T.home + 1.85, 0.7, 0.3, 300, 900)
  for (const [at, a] of [[2.55, 0.2], [2.95, 0.14], [3.4, 0.08]]) hit(T.home + at, 0.12, a, 120, { pan: 0.3 })
  gull(T.home + 3.1, 0.5, 0.035)
  gull(T.home + 4.4, -0.4, 0.024)

  // ------------------------------------------------ a small shared room, then level
  for (const [out, taps] of [
    [L, [1423, 2251, 3389]],
    [R, [1601, 2087, 3637]],
  ]) {
    const y = taps.map((d) => new Float32Array(d))
    let damp = 0
    for (let i = 0; i < N; i++) {
      let sum = 0
      y.forEach((buf, k) => {
        const j = i % taps[k],
          v = buf[j]
        sum += v
        buf[j] = room[i] + v * 0.58
      })
      damp += 0.35 * (sum - damp)
      out[i] += damp * 0.3
    }
  }
  let peak = 0
  const mix = new Float32Array(N * 2)
  for (let i = 0; i < N; i++) {
    const t = i / rate,
      edge = Math.min(1, t * 4, (T.end - t) / 0.9)
    for (const [ch, x] of [L[i], R[i]].entries()) peak = Math.max(peak, Math.abs((mix[i * 2 + ch] = Math.tanh(x * 2) * edge)))
  }
  for (let i = 0; i < mix.length; i++) mix[i] *= 0.84 / peak
  writeFileSync(path, Buffer.from(mix.buffer))
}
