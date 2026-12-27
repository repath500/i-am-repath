import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Run after rendering, or against the published assets with npm run check:film -- dist/quay.
const folder = process.argv[2] ?? 'scenery/quay'
const probe = JSON.parse(
  execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_name,codec_type,duration,width,height',
      '-of',
      'json',
      folder + '/story.mp4',
    ],
    { encoding: 'utf8' },
  ),
)
const video = probe.streams.find((stream) => stream.codec_type === 'video')
assert.equal(video.codec_name, 'h264')
assert.equal(video.width / video.height, 16 / 9)
assert.ok(
  probe.streams.some((stream) => stream.codec_name === 'aac'),
  'Missing sound effects',
)
const ends = Math.round(Number(video.duration))
const label = Math.floor(ends / 60) + ':' + String(ends % 60).padStart(2, '0')
assert.ok(
  readFileSync('src/Watch.tsx', 'utf8').includes('>' + label + '<'),
  'Update the story button to ' + label,
)

function seconds(time) {
  return time.split(':').reduce((total, part) => total * 60 + Number(part), 0)
}
const captions = readFileSync(folder + '/film.vtt', 'utf8')
assert.ok(captions.startsWith('WEBVTT'))
let end = 0
for (const line of captions.split(/\r?\n/)) {
  if (!line.includes(' --> ')) continue
  const [start, next] = line.split(' --> ').map(seconds)
  assert.ok(
    start >= end && next > start && next <= ends + 0.05,
    'Check caption timing at ' + line,
  )
  end = next
}
assert.ok(end > 0 && ends - end < 3, 'Check the final caption')
console.log(
  'Verified ' + label + ' video, audio, caption timing and player label.',
)
