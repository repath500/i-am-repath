import captions from '../scenery/quay/film.vtt?raw'

const cues = captions
  .trim()
  .split(/\r?\n\r?\n/)
  .slice(1)
  .map((block) => block.split(/\r?\n/).slice(1).join(' '))
const chapters = [
  [0, 'Home in Waterford', 0],
  [4, 'My first shop', 1],
  [10, 'Analog Devices', 3],
  [19, 'The takeaway', 5],
  [27, 'Testing AI models and products', 7],
  [36, 'Building Leemer Group', 9],
  [47, 'Community football', 13],
  [56, 'Back on the quay', 16],
] as const
export const scenes = chapters.map(([start, name, index], n) => ({
  start,
  name,
  end: chapters[n + 1]?.[0] ?? 62,
  text: cues.slice(index, chapters[n + 1]?.[2]).join(' '),
}))
