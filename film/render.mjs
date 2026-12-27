import { createCanvas, loadImage } from '@napi-rs/canvas'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFileSync, rmSync } from 'node:fs'
import { counter, ticket } from './counter.mjs'
import { works, waferArt, WAFER_FROM } from './works.mjs'
import { labScene, TILT } from './lab.mjs'
import { tower, rocketBetween } from './tower.mjs'
import { pitch, photoFrame, photoPrint } from './pitch.mjs'
import { layer, use, ball, rect as px, text as pxText, centred, tick, INK } from './pixel.mjs'
import { T } from './timeline.mjs'
import { sound } from './sound.mjs'

const W = 1280,
  H = 720,
  fps = 30,
  ink = '#101f36'
const root = 'scenery/quay/',
  canvas = createCanvas(W, H),
  c = canvas.getContext('2d')
const art = {}
for (const name of [
  'sky',
  'grass',
  'boats',
  'town',
  'clouds',
  'ray',
])
  art[name] = await loadImage(root + name + '.png')
const { sin, cos, PI } = Math
const mix = (a, b, k) => a + (b - a) * k
const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
const ease = (t, a, b) => 0.5 - 0.5 * cos(PI * ramp(t, a, b))
function rect(x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function text(str, x, y, size, color = ink, font = 'Arial', align = 'center') {
  c.fillStyle = color
  c.font = 'bold ' + size + 'px "' + font + '"'
  c.textAlign = align
  c.fillText(str, x, y)
}
function transform(x, y, scale, rot, draw) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(scale, scale)
  draw()
  c.restore()
}
function polygon(color, ...points) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = color
  c.fill()
}
function sky(t) {
  c.imageSmoothingEnabled = false
  c.drawImage(art.sky, 0, 0, W, H)
  c.drawImage(art.clouds, -100 + 60 * sin(t * 0.4), -12, 1450, 720)
  for (let i = 0; i < 6; i++) {
    const x = ((t * 79 + i * 161) % 1580) - 100,
      y = 24 + i * 12 + sin(t * 3 + i) * 8,
      h = sin(t * 6 + i) * 11
    polygon(
      ink,
      x - 20,
      y - h,
      x - 7,
      y - h,
      x,
      y,
      x + 8,
      y - h,
      x + 21,
      y - h,
      x + 10,
      y - h + 4,
      x,
      y + 7,
      x - 10,
      y - h + 4,
    )
  }
}
// u counts from the moment the team photo starts to fall; negative is the opening
function quay(t, u = -1) {
  const intro = u < 0,
    dive = ease(t, 2.95, 3.95),
    zoom = intro ? 1.03 + t * 0.03 + 5.4 * dive ** 1.6 : 1 + 0.78 * (1 - ease(u, -0.6, 2.5))
  const look = intro ? [mix(640, WINDOW.x, ease(t, 2.6, 3.7)), mix(360, WINDOW.y, ease(t, 2.6, 3.7))] : [640, 360]
  const s = intro ? ease(t, 0.35, 1.1) : ease(u, 1.9, 2.75)
  transform(640, 360, zoom, 0, () => {
    c.translate(-look[0], -look[1])
    sky(t)
    c.drawImage(art.town, 0, 0, W, H)
    if (intro) {
      // one window with the light on
      rect(WINDOW.x - 9, WINDOW.y - 11, 18, 22, ink)
      rect(WINDOW.x - 7, WINDOW.y - 9, 14, 18, '#ffd783')
      rect(WINDOW.x - 1, WINDOW.y - 9, 2, 18, '#b46a4a')
    }
    c.drawImage(art.boats, 50 * sin(t * 0.5), sin(t * 4) * 2, W, H)
    for (let i = 0; i < 120; i++) {
      const x = ((i * 347) % 1280) + 10 * sin(t * 2 + i)
      rect(x, 545 + ((i * 47) % 84), 8 + 8 * sin(t * 2 + i), 2, '#fffadaaa')
    }
    if (!intro) title(s, 249, 126, 'Repath Khan', 'Waterford, Ireland', ease(u, 2.85, 3.3), 0.85 + s * 0.16 + 0.018 * sin(t * 2))
    c.drawImage(art.grass, 0, 0, W, H)
    if (!intro) {
      // the match ball rolls home
      const roll = 1 - (1 - ramp(u, 2.2, 4)) ** 2.2
      c.save()
      c.scale(2, 2)
      const before = use(c)
      if (roll > 0) ball(mix(672, 392, roll), 317 - Math.abs(sin(roll * 11)) * 9 * (1 - roll), 7, roll * -30)
      use(before)
      c.restore()
    }
    c.drawImage(art.ray, 544, 484 + sin(t * 4) * 2, 192, 158)
  })
  if (intro) title(s * (1 - ease(t, 2.6, 3.05)), 232, 118, 'Call me Ray', 'Waterford, Ireland', ease(t, 0.95, 1.4) * (1 - ease(t, 2.5, 2.8)))
}
const WINDOW = { x: 455, y: 497 }
function title(s, y, size, main, sub, k, scale = 1) {
  if (s <= 0) return
  transform(640, y, scale, 0, () => {
    c.save()
    c.beginPath()
    c.rect(-600, -size * 1.05, 1200, size * 1.35)
    c.clip()
    text(main, 0, size * 1.3 * (1 - s), size)
    c.restore()
    c.save()
    c.globalAlpha = k
    text(sub, 0, 64 + 10 * (1 - k), 34)
    c.restore()
  })
}

// a second screen, for the moments when two scenes share the frame
const spare = createCanvas(W, H),
  b = spare.getContext('2d')
function through(x, y, w, h, scene) {
  // look at a whole scene through a growing rectangle
  scene(b)
  const s = Math.max(w / W, h / H)
  c.save()
  c.beginPath()
  c.rect(x - w / 2, y - h / 2, w, h)
  c.clip()
  c.imageSmoothingEnabled = true
  c.drawImage(spare, x - (W * s) / 2, y - (H * s) / 2, W * s, H * s)
  c.restore()
}
const wafer = layer(200, 200, waferArt)
function disc(x, y, r, turn, moon) {
  transform(x, y, r / 97, turn, () => {
    c.imageSmoothingEnabled = r < 60
    c.drawImage(wafer, -100, -100)
  })
  // a band of colour slides across as it turns
  c.save()
  c.beginPath()
  c.arc(x, y, r * 0.98, 0, 7)
  c.clip()
  const shine = c.createLinearGradient(x - r, y - r, x + r, y + r),
    p = 0.5 + 0.32 * sin(turn * 5)
  shine.addColorStop(Math.max(0, p - 0.18), '#ffffff00')
  shine.addColorStop(p, '#fff6dc99')
  shine.addColorStop(Math.min(1, p + 0.18), '#ffffff00')
  c.fillStyle = shine
  c.fillRect(x - r, y - r, r * 2, r * 2)
  if (moon) rect(x - r, y - r, r * 2, r * 2, '#fff0c8' + Math.round(moon * 255).toString(16).padStart(2, '0'))
  c.restore()
}
const front = ticket()
const reverse = layer(220, 255, () => {
  px(0, 0, 220, 255, INK)
  px(2, 2, 216, 251, 'fffaf0')
  px(2, 2, 216, 40, '35507c')
  pxText('TEST CARD', 20, 13, 'fffaf0', 3)
  ;['ASK IT', 'STRETCH IT', 'BREAK IT', 'TRY AGAIN'].forEach((s, i) => {
    px(20, 62 + i * 46, 24, 24, INK)
    px(22, 64 + i * 46, 20, 20, 'fffaf0')
    if (i < 3) tick(25, 67 + i * 46, 'ff6024', 2)
    pxText(s, 58, 67 + i * 46, INK, 2)
    px(20, 96 + i * 46, 180, 1, 'c9d3dc')
  })
})
function card(t) {
  const flip = ease(t, T.lab, T.lab + 0.55) * PI,
    go = ease(t, T.lab + 0.6, T.lab + 1.25),
    lift = sin(ramp(t, T.lab, T.lab + 0.55) * PI)
  if (go >= 1) return
  c.save()
  c.translate(mix(640, 366, go), mix(360, 432, go) - 90 * sin(go * PI))
  c.rotate(-0.5 * sin(go * PI))
  const s = mix(1, 0.05, go) * (1 + 0.08 * lift)
  c.scale(s * Math.max(0.02, Math.abs(cos(flip))), s)
  c.imageSmoothingEnabled = s < 0.9
  rect(-208, -243, 440, 510, '#07101f66')
  c.drawImage(flip < PI / 2 ? front : reverse, -220, -255, 440, 510)
  c.restore()
}
function falling(t, u) {
  // the team photo drops onto the grass beside Ray
  const k = ramp(u, 0, 1.75),
    e = ease(k, 0, 1),
    z = 1 + 0.78 * (1 - ease(u, -0.6, 2.5))
  const x = 640 + (392 - 640) * z,
    y = 360 + (628 - 360) * z
  const p = photoPrint(),
    s = mix(1, 0.108 * z, 1 - (1 - e) ** 1.9)
  c.save()
  c.translate(mix(640, x, e) + 110 * sin(k * PI * 2) * (1 - k), mix(400, y, e ** 1.5))
  c.rotate(-0.16 * e + 0.28 * sin(k * PI * 2.5) * (1 - k))
  c.scale(s, s * (1 - 0.3 * sin(k * PI * 3) ** 2 * (1 - k)))
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  rect(-664, -424, 1360, 880, '#0b162855')
  c.drawImage(p, -680, -440)
  c.restore()
}

function frame(t) {
  c.resetTransform()
  c.globalAlpha = 1
  c.imageSmoothingEnabled = false
  if (t < 3.95) {
    quay(t)
    const k = ease(t, 3.0, 3.95) ** 1.6
    if (t > 3) {
      const w = mix(14, W, k),
        h = mix(18, H, k)
      if (k > 0.004) {
        rect(640 - w / 2 - 14 * (1 - k), 360 - h / 2 - 14 * (1 - k), w + 28 * (1 - k), h + 28 * (1 - k), '#b46a4a')
        through(640, 360, w, h, (x) => works(x, t))
      }
    }
  } else if (t < T.shop) {
    works(c, t)
    const g0 = T.wafer + 0.25
    if (t >= g0) {
      const k = ease(t, g0, T.shop - 0.12) ** 1.5
      disc(mix(WAFER_FROM.x, 640, k), mix(WAFER_FROM.y, 360, k), 48 * (800 / 48) ** k, (t - g0) * 0.6)
    }
  } else if (t < T.lab) {
    counter(c, t - T.shop)
    if (t < T.shop + 1) {
      // the wafer settles as the moon over the quay
      const k = ease(t, T.shop - 0.1, T.shop + 0.95)
      if (k < 1) disc(mix(640, 348, k), mix(360, 95, k), 800 * (20 / 800) ** k, (t - T.wafer - 0.25) * 0.6, ramp(k, 0.8, 1))
    }
  } else if (t < TILT[0]) {
    const k = ease(t, T.lab + 0.2, T.lab + 0.85)
    if (k < 1) counter(c, t - T.shop, true)
    if (k > 0) {
      labScene(b, t)
      const w = mix(300, W, k),
        h = mix(420, H, k)
      if (k < 1) rect(640 - w / 2 - 4, 360 - h / 2 - 4, w + 8, h + 8, '#66d9f6')
      c.save()
      c.beginPath()
      c.rect(640 - w / 2, 360 - h / 2, w, h)
      c.clip()
      c.drawImage(spare, 0, 0)
      c.restore()
    }
    card(t)
  } else if (t < TILT[1]) {
    const k = Math.round(H * ease(t, ...TILT))
    labScene(b, t)
    c.drawImage(spare, 0, k)
    tower(b, t)
    c.drawImage(spare, 0, k - H)
    rocketBetween(c, t)
  } else if (t < T.pitch + 0.35) {
    if (t < T.pitch) tower(c, t)
    else {
      pitch(c, t)
      tower(b, t)
      c.globalAlpha = 1 - ease(t, T.pitch, T.pitch + 0.35)
      c.drawImage(spare, 0, 0)
      c.globalAlpha = 1
    }
  } else if (t < T.photo) pitch(c, t)
  else if (t < T.home) photoFrame(c, t)
  else {
    quay(t, t - T.home)
    falling(t, t - T.home)
  }
  // the camera flash
  const flash = Math.max(0, 1 - Math.abs(t - T.photo) / (t < T.photo ? 0.06 : 0.45))
  if (flash) rect(0, 0, W, H, '#fffaf0' + Math.round(flash * 255).toString(16).padStart(2, '0'))
}

// `--at=7,30.5 --out=dir` writes single frames for review and renders nothing.
const arg = (name) => process.argv.find((a) => a.startsWith('--' + name + '='))?.split('=')[1]
if (arg('at')) {
  for (const time of arg('at').split(',')) {
    frame(+time)
    writeFileSync(`${arg('out') ?? '.'}/${time}.png`, canvas.toBuffer('image/png'))
  }
  process.exit()
}
// Keep the factory and kitchen illustrations in sync with the film.
frame(16.4)
writeFileSync(root + 'factory.jpg', canvas.toBuffer('image/jpeg', 94))
frame(T.shop + 3)
writeFileSync(root + 'counter.jpg', canvas.toBuffer('image/jpeg', 94))
if (!process.argv.includes('--stills')) {
  const audio = root + 'foley.raw'
  sound(audio)
  const proc = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1280x720',
      '-r',
      String(fps),
      '-i',
      'pipe:0',
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      audio,
      '-i',
      root + 'film.vtt',
      '-map',
      '0:v',
      '-map',
      '1:a',
      '-map',
      '2:s',
      '-c:s',
      'mov_text',
      '-metadata:s:s:0',
      'language=eng',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-tune',
      'animation',
      '-crf',
      '23',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-movflags',
      '+faststart',
      root + 'story.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(proc, 'exit')
  for (let i = 0; i < fps * T.end; i++) {
    frame(i / fps)
    if (!proc.stdin.write(canvas.data())) await once(proc.stdin, 'drain')
  }
  proc.stdin.end()
  if ((await done)[0]) throw Error('FFmpeg failed')
  rmSync(audio)
}
