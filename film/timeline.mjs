// Every cut, and every beat the picture and the sound have to agree on.
export const T = {
  room: 3.7, // through a lit window into the student room
  pan: 9.9, // the camera follows a parcel through the wall
  stop: 14.5, // the line stops
  fix: 17.0, // and starts again
  wafer: 17.9, // a wafer comes up to the lens
  shop: 19.2, // and settles as the moon over the takeaway
  lab: 26.7, // the ticket turns over
  walk: 31.7,
  launch: 34.9,
  tower: 35.7,
  pitch: 47.2, // the envelope becomes a ball
  photo: 52.7,
  home: 55.9,
  end: 62,
}
// student shop: orders bunch up until the camera leaves
export const ORDERS = []
for (let at = T.room + 1.1, gap = 0.62; at < T.pan + 0.5; gap = Math.max(0.13, gap * 0.9)) {
  ORDERS.push(at)
  at += gap
}
// model tests: [time, chamber, passed]
export const TESTS = [
  [1.9, 0, 1], [2.2, 1, 1], [2.5, 2, 1], [2.8, 0, 0], [3.1, 1, 0], [3.4, 2, 0],
  [3.75, 0, 1], [4.0, 1, 1], [4.25, 2, 1],
].map(([at, i, ok]) => [T.lab + at, i, ok])
// storeys swing in and land
export const LANDS = [1.35, 4.35, 7.25].map((at) => T.tower + at)
export const KICKS = [1.05, 1.9, 2.75, 3.75].map((at) => T.pitch + at)
export const GOAL = T.pitch + 4.2
