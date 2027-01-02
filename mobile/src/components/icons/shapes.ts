import { copyPath } from './copy-path';
import { corePath, flamePath } from './flame-path';
import { iconTokens } from './icon-tokens';
import { scanCorners, scanDetails } from './scan-path';

export type Shape = { outline: string; filled?: string; dots?: string };

const { opticalInset: inset, canvas, outerRadius, innerRadius, strokeWidth, minGap } = iconTokens;
const edge = inset + strokeWidth / 2;
const span = canvas - edge * 2;

function box(x: number, y: number, w: number, h: number, r: number) {
  'worklet';
  return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}
    V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}
    Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
}

function circle(x: number, y: number, r: number) {
  return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}

function tileGrid(start: number, tile: number, gap: number, radius: number) {
  'worklet';
  const next = start + tile + gap;
  return box(start, start, tile, tile, radius) + box(next, start, tile, tile, radius)
    + box(start, next, tile, tile, radius) + box(next, next, tile, tile, radius);
}

export function qrTiles(t: number) {
  'worklet';
  const width = 2.25 * t;
  return tileGrid(12.625 - width / 2, width, 4.25 - width, 0.65 * t);
}

const heart = 'M10 16.6c-.4 0-.8-.2-1.2-.5C6 14 3 11.5 3 8.2c0-2.7 1.7-4.6 4.1-4.6 1.3 0 2.3.6 2.9 1.6.6-1 1.6-1.6 2.9-1.6 2.4 0 4.1 1.9 4.1 4.6 0 3.3-3 5.8-5.8 7.9-.4.3-.8.5-1.2.5Z';
const heartFill = 'M10 17.6c-.6 0-1.2-.2-1.7-.6C5 14.6 2 11.8 2 8.2c0-3.3 2.2-5.6 5.1-5.6 1.1 0 2.2.4 2.9 1.1.7-.7 1.8-1.1 2.9-1.1 2.9 0 5.1 2.3 5.1 5.6 0 3.6-3 6.4-6.3 8.8-.5.4-1.1.6-1.7.6Z';
const star = 'M9.3 3.4q.7-1.1 1.4 0l1.8 3.8 4.3.6q1.1.2.3 1.1l-3.1 3 .8 4.2q.2 1.2-.9.7L10 14.7l-3.9 2.1q-1.1.5-.9-.7l.8-4.2-3.1-3q-.8-.9.3-1.1l4.3-.6Z';
const starFill = 'M8.9 2.9q1.1-1.8 2.2 0l2 4 4.4.6q1.9.4.5 1.8l-3.2 3.1.7 4.4q.3 1.9-1.4 1L10 15.7l-4.1 2.1q-1.7.9-1.4-1l.7-4.4L2 9.3q-1.4-1.4.5-1.8l4.4-.6Z';
const check = 'M4 10.5 8 14.5 16 6';
const appIconHeart = 'M10 13.6q-.3 0-.6-.2C7.6 12.1 6 10.8 6 8.9c0-1.5 1-2.4 2.2-2.4q1.1 0 1.8.9.7-.9 1.8-.9c1.2 0 2.2.9 2.2 2.4 0 1.9-1.6 3.2-3.4 4.5q-.3.2-.6.2Z';
const smallCheckCutout = 'M5.6 10.9a1 1 0 0 1 1.4-1.4l1.8 1.8 4.2-4.4a1 1 0 1 1 1.4 1.4l-4.9 5.2a1 1 0 0 1-1.4 0Z';

const profileHead = circle(10, 7.6, 2.1);
const profile: Shape = {
  outline: circle(10, 10, 7) + 'M5.2 15.1C6 13.3 7.8 12.4 10 12.4S14 13.3 14.8 15.1',
  dots: profileHead,
  filled: circle(10, 10, 8) + profileHead
    + 'M5.8 14.2C6.3 12.4 8 11.4 10 11.4S13.7 12.4 14.2 14.2A6 6 0 0 1 5.8 14.2Z',
};
const photo: Shape = {
  outline: box(3, 3.5, 14, 13, outerRadius) + 'M3.4 13.5l3.5-3.4q.7-.7 1.4 0l2.8 2.8 2.4-2.1q.6-.6 1.2 0l2.3 2.3',
  dots: circle(12.7, 7.3, 1.2),
  filled: box(2, 2.5, 16, 15, outerRadius) + circle(13.1, 7, 1.6)
    + 'M4.5 13.5l2.9-3.1q.7-.7 1.4 0l2.8 2.7 1.9-1.6q.5-.5 1 0l1.2 1.4q.7 1.2-.7 1.6H5.4q-1.1 0-.9-1Z',
};
const lock: Shape = {
  outline: box(3.5, 8.2, 13, 8.8, outerRadius) + 'M6.5 8V6.5a3.5 3.5 0 0 1 7 0V8',
  dots: circle(10, 12.5, 1.2),
  filled: box(2.5, 7.5, 15, 10.5, outerRadius) + circle(10, 12.6, 1.35)
    + 'M5.4 7.5V6.4a4.6 4.6 0 0 1 9.2 0v1.1h-2V6.4a2.6 2.6 0 0 0-5.2 0v1.1Z',
};

export const iconShapes = {
  four: {
    outline: box(3, 3, 14, 14, 3),
    dots: circle(7, 7, 1.8) + circle(13, 7, 1.8) + circle(7, 13, 1.8) + circle(13, 13, 1.8),
  },
  boxes: {
    outline: 'M4 4H16V16H4Z',
    dots: circle(4, 4, 2) + circle(4, 16, 2) + circle(16, 4, 2) + circle(16, 16, 2),
  },
  crossword: {
    outline: box(3, 3, 14, 14, outerRadius) + 'M3 10h14M10 3v14',
    dots: 'M10 3h3.5Q17 3 17 6.5V10h-7ZM3 10h7v7H6.5Q3 17 3 13.5Z',
  },
  backspace: { outline: 'M7.5 4.5h7Q17 4.5 17 7v6q0 2.5-2.5 2.5h-7L3 10Zm1.5 3.4 4.2 4.2m0-4.2L9 12.1' },
  flame: {
    outline: 'M10 17a6 6 0 0 1-6-6c0-2 1-3.5 2.4-5 .1 1.5.7 2.3 1.4 2.7C9.6 7 10 5 9.7 3c3.7 1.7 6.3 4.7 6.3 8a6 6 0 0 1-6 6Z',
    filled: flamePath(0) + corePath(0),
  },
  heart: { outline: heart, filled: heartFill },
  calendar: {
    outline: box(edge, 4.5, span, 12.5, outerRadius) + 'M3 8.6h14M7 3v2.7m6-2.7v2.7',
    dots: box(6.2, 11.1, 2.3, 2.3, .7) + box(11.4, 11.1, 2.3, 2.3, .7),
    filled: 'M6 3.5v-.4a1 1 0 0 1 2 0v.4h4v-.4a1 1 0 0 1 2 0v.4h.2c2.4 0 3.8 1.4 3.8 3.8v6.8c0 2.5-1.4 3.9-3.8 3.9H5.8C3.4 18 2 16.6 2 14.1V7.3c0-2.4 1.4-3.8 3.8-3.8Z'
      + box(4.7, 7, 10.6, 2, 1) + box(6, 11.5, 2.4, 2.4, .7) + box(11.6, 11.5, 2.4, 2.4, .7),
  },
  collections: {
    outline: tileGrid(edge, (span - minGap - strokeWidth) / 2, minGap + strokeWidth, innerRadius),
    filled: tileGrid(inset, (canvas - 2 * inset - minGap) / 2, minGap, innerRadius + .7),
  },
  profile,
  avatarSpark: {
    outline: 'M10 3.6Q11.5 8.5 16.4 10Q11.5 11.5 10 16.4Q8.5 11.5 3.6 10Q8.5 8.5 10 3.6Z',
    filled: 'M8.9 3.2C9.2 2.1 10.8 2.1 11.1 3.2C12.2 6.7 13.3 7.8 16.8 8.9C17.9 9.2 17.9 10.8 16.8 11.1C13.3 12.2 12.2 13.3 11.1 16.8C10.8 17.9 9.2 17.9 8.9 16.8C7.8 13.3 6.7 12.2 3.2 11.1C2.1 10.8 2.1 9.2 3.2 8.9C6.7 7.8 7.8 6.7 8.9 3.2Z',
  },
  add: { outline: 'M10 3.8v12.4M3.8 10h12.4' },
  photo,
  media: {
    outline: box(3, 4, 14, 12, outerRadius) + 'M6.2 2.8v2.4m7.6-2.4v2.4M6.2 15v2.2m7.6-2.2v2.2',
    dots: 'M8.5 7.3q0-.6.6-.3l4.2 2.5q.7.5 0 1l-4.2 2.5q-.6.3-.6-.3Z',
    filled: box(2, 3, 16, 14, outerRadius) + box(5, 4, 2.4, 2, .65) + box(12.6, 4, 2.4, 2, .65)
      + box(5, 14, 2.4, 2, .65) + box(12.6, 14, 2.4, 2, .65)
      + 'M8.3 7.6q0-.9.8-.5l4.2 2.4q.9.5 0 1l-4.2 2.4q-.8.4-.8-.5Z',
  },
  gallery: {
    outline: box(5.5, 6, 11.5, 11, 2.5) + 'M3 12.5V5.7Q3 3 5.7 3H13M6 14.3l3-2.8 3 2.8 1.8-1.6 3.1 2.2',
    dots: circle(13, 9, 1),
    filled: 'M2 12.5V5.7C2 3.4 3.4 2 5.7 2H13a1 1 0 0 1 0 2H5.7C4.5 4 4 4.5 4 5.7v6.8a1 1 0 0 1-2 0Z'
      + box(5.8, 5.8, 12.2, 12.2, 3) + circle(13.9, 9.3, 1.15)
      + 'M8 14.7l2.2-2.3q.6-.6 1.2 0l1.6 1.7 1.1-1q.5-.4 1 0l1 1.3q.6 1-.6 1.1H8.5q-.8-.1-.5-.8Z',
  },
  video: {
    outline: box(3, 5, 10, 10, 2.6) + 'M13 8 2.9-2q1.1-.7 1.1.5v7q0 1.2-1.1.5L13 12',
    filled: box(2, 4, 12, 12, outerRadius) + 'M15.8 7.7l.9-.8q1.3-1 1.3.6v5q0 1.6-1.3.6l-.9-.8Z',
  },
  earth: {
    outline: circle(10, 10, 7),
    dots: 'M4 7L6 4.5 10 3 11 5 9 7H7V9L10 10 11 12 8 16 7 13 5 11Z M16 7L13 8 12 10 14 12 14.5 15 17 11Z',
  },
  globe: {
    outline: circle(10, 10, 7) + 'M3 10h14M10 3c2 1.8 3 4.1 3 7s-1 5.2-3 7c-2-1.8-3-4.1-3-7s1-5.2 3-7Z',
    filled: circle(10, 10, 8)
      + 'M4.3 9c.4-1.7 1.5-3.1 2.8-3.9C6.6 6.4 6.3 7.7 6.2 9ZM8.2 9c.1-2 .9-3.7 1.8-4.7.9 1 1.7 2.7 1.8 4.7ZM13.8 9c-.1-1.3-.4-2.6-.9-3.9 1.3.8 2.4 2.2 2.8 3.9ZM4.3 11h1.9c.1 1.3.4 2.6.9 3.9-1.3-.8-2.4-2.2-2.8-3.9ZM8.2 11h3.6c-.1 2-.9 3.7-1.8 4.7-.9-1-1.7-2.7-1.8-4.7ZM13.8 11h1.9c-.4 1.7-1.5 3.1-2.8 3.9.5-1.3.8-2.6.9-3.9Z',
  },
  star: { outline: star, filled: starFill },
  /** A smiling sticker with its bottom-right corner peeling up. */
  sticker: {
    outline: 'M6.5 3h7Q17 3 17 6.5V11l-6 6H6.5Q3 17 3 13.5v-7Q3 3 6.5 3ZM11 17v-3q0-3 3-3h3M7 12.2q1.6 1.7 3.6.4',
    dots: circle(7.7, 8.2, 1.1) + circle(12.3, 8.2, 1.1),
  },
  gift: {
    outline: box(3, 7.4, 14, 9.6, 2.8) + 'M3 11h14M10 7.4V17m0-9.6C8 7.4 5.5 7 5.5 5q0-1.6 1.7-1.6Q9.2 3.4 10 7.4c2 0 4.5-.4 4.5-2.4q0-1.6-1.7-1.6-2 0-2.8 4Z',
    filled: 'M2 12h7v6H5a3 3 0 0 1-3-3Zm9 0h7v3a3 3 0 0 1-3 3h-4ZM2 10V9a2 2 0 0 1 2-2h1.1a2.8 2.8 0 0 1 4.9-2.4A2.8 2.8 0 0 1 14.9 7H16a2 2 0 0 1 2 2v1Z'
      + 'M7.2 4.9C6 5 6.5 7 8.8 7c-.2-1.3-.8-2.2-1.6-2.1ZM12.8 4.9c-.8-.1-1.4.8-1.6 2.1 2.3 0 2.8-2 1.6-2.1Z',
  },
  clock: {
    outline: circle(10, 10, 7) + 'M10 6v4l2.8 2.5',
    filled: circle(10, 10, 8) + 'M9 6a1 1 0 0 1 2 0v3.6l2.4 2.2a1 1 0 0 1-1.4 1.4l-2.7-2.5a1 1 0 0 1-.3-.7Z',
  },
  folder: {
    outline: 'M3 6.6Q3 4 5.6 4h2.5q.8 0 1.4.6l1.6 1.5h3.1Q17 6.1 17 9v5.2q0 2.8-2.8 2.8H5.8Q3 17 3 14.2Z',
    filled: 'M2 6.5Q2 3 5.5 3h2.7q1.1 0 1.9.8l1.4 1.3h2.7Q18 5.1 18 9v5.2q0 3.8-3.8 3.8H5.8Q2 18 2 14.2Z'
      + box(5.1, 8.3, 5.2, 2, 1),
  },
  memories: {
    outline: 'M3 4.8q3.6-.8 7 1.6 3.4-2.4 7-1.6v10.6q-3.8-.7-7 1.6-3.2-2.3-7-1.6ZM10 6.4V17',
    filled: 'M2 5q0-1.4 1.5-1.5Q6.5 3.2 9 5v12q-2.5-1.6-5.5-1.3Q2 15.8 2 14.5Zm9 0q2.5-1.8 5.5-1.5Q18 3.6 18 5v9.5q0 1.3-1.5 1.2-3-.3-5.5 1.3Z',
  },
  camera: {
    outline: 'M3 8.4Q3 6.5 5 6.5h1.2l1-1.8q.4-.7 1.3-.7h3q.9 0 1.3.7l1 1.8H15q2 0 2 1.9v5.9q0 2.7-2.7 2.7H5.7Q3 17 3 14.3Z' + circle(10, 11.3, 2.7),
    filled: 'M2 8.7q0-3.2 3.1-3.2h.6l.8-1.3Q7.2 3 8.7 3h2.6q1.5 0 2.2 1.2l.8 1.3h.6Q18 5.5 18 8.7V14q0 4-4 4H6q-4 0-4-4Z'
      + circle(10, 11.5, 3.8) + circle(10, 11.5, 1.7),
  },
  edit: {
    outline: 'm3.5 12.4 8.9-8.9q1.2-1.2 2.4 0l1.7 1.7q1.2 1.2 0 2.4l-8.9 8.9-4.6.5ZM11.1 4.9l4 4',
    filled: 'M2.4 13.1q.1-.8.7-1.4l7.2-7.2 5.2 5.2-7.2 7.2q-.6.6-1.4.7l-3.7.4Q2 18.1 2.1 17Zm9.4-10.1q1.7-1.7 3.4 0L17 4.8q1.7 1.7 0 3.4Z',
  },
  delete: {
    outline: 'M3 6h14M7.5 6V4.5Q7.5 3 9 3h2q1.5 0 1.5 1.5V6M4.5 6v8q0 3 3 3h5q3 0 3-3V6M8 9.5v4m4-4v4',
    filled: 'M3 8h14v6.2q0 3.8-3.8 3.8H6.8Q3 18 3 14.2ZM3 4.5h3.3Q6.3 2 8.8 2h2.4q2.5 0 2.5 2.5H17a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2Z'
      + box(6.9, 10, 2, 5.6, 1) + box(11.1, 10, 2, 5.6, 1),
  },
  trophy: {
    outline: 'M6 3h8v5a4 4 0 0 1-8 0ZM6 5H3v1a4 4 0 0 0 4 4m7-5h3v1a4 4 0 0 1-4 4m-3 2v5m-3 0h6',
  },
  check: { outline: check },
  checkCircle: { outline: circle(10, 10, 7) + 'M6.6 10 2.3 2.4 4.6-4.8', filled: circle(10, 10, 8) + smallCheckCutout },
  circle: { outline: circle(10, 10, 7), filled: circle(10, 10, 8) },
  back: { outline: 'M13 4.5l-5.65 4.75q-.9.75 0 1.5L13 15.5' },
  chevron: { outline: 'M7 4.5l5.65 4.75q.9.75 0 1.5L7 15.5' },
  chevronUp: { outline: 'm4 12.8 6-6 6 6' },
  chevronDown: { outline: 'm4 7.2 6 6 6-6' },
  close: { outline: 'm5.1 5.1 9.8 9.8m0-9.8-9.8 9.8' },
  restart: { outline: 'M3.5 8A6.75 6.75 0 1 1 4 13M3.5 3.5V8H8' },
  undo: { outline: 'M7.5 4.5 4 8l3.5 3.5M4 8h7.5a4.25 4.25 0 0 1 0 8.5H9' },
  textFormat: { outline: 'M3.5 5h9M8 5v11m4.5-6h4m-2 0v6' },
  bold: { outline: 'M6 3.8h4.6a3 3 0 0 1 0 6H6Zm0 6h5.3a3.35 3.35 0 0 1 0 6.7H6Z' },
  italic: { outline: 'M9 3.8h6M5 16.2h6m.75-12.4-3.5 12.4' },
  underline: { outline: 'M6 3.5v5.2a4 4 0 0 0 8 0V3.5M5 16.8h10' },
  strikethrough: {
    outline: 'M13.6 5.4Q12.6 3.8 10 3.8 6.4 3.8 6.4 6.6q0 1.6 2 2.4M3.5 10.5h13m-3.4 2.6q.8.8.8 1.8 0 2.4-3.9 2.4-2.9 0-4-1.8',
  },
  listBullet: {
    outline: 'M8.75 5.5H16M8.75 10H16M8.75 14.5H16',
    dots: circle(4.5, 5.5, 1.3) + circle(4.5, 10, 1.3) + circle(4.5, 14.5, 1.3),
  },
  listDash: { outline: 'M3.5 5.5h2M3.5 10h2M3.5 14.5h2M8.75 5.5H16M8.75 10H16M8.75 14.5H16' },
  listNumber: { outline: 'M3.6 4.6 5 3.6v5.4m-1.6 3.7a1.6 1.6 0 1 1 2.7 1.2L3.4 16.5h3M9.5 6.3H16m-6.5 7.4H16' },
  blockQuote: { outline: 'M4 3.5v13M8.5 6H16m-7.5 4H16m-7.5 4H13' },
  more: { outline: '', dots: circle(4.3, 10, 1.3) + circle(10, 10, 1.3) + circle(15.7, 10, 1.3) },
  search: { outline: circle(9.5, 9.5, 6.5) + `M14.1 14.1L${canvas - edge} ${canvas - edge}` },
  location: {
    outline: 'M16.5 8.8c0 3.8-4.1 7.1-5.7 8.3q-.8.6-1.6 0C7.6 15.9 3.5 12.6 3.5 8.8a6.5 6.5 0 0 1 13 0Z' + circle(10, 8.5, 2.15),
    filled: 'M17.4 8.9c0 4.2-4.5 7.7-6.3 9q-1.1.8-2.2 0C7.1 16.6 2.6 13.1 2.6 8.9a7.4 7.4 0 1 1 14.8 0Z' + circle(10, 8.6, 2.5),
  },
  account: {
    outline: circle(10, 5.5, 2.5) + 'M4 17v-.8c0-2.1 2.7-4.2 6-4.2s6 2.1 6 4.2v.8',
    filled: circle(10, 5.5, 3.5)
      + 'M3 16.3c0-3 3.1-5.3 7-5.3s7 2.3 7 5.3v.3q0 1.4-1.4 1.4H4.4Q3 18 3 16.6Z',
  },
  settings: {
    outline: 'M7.6 4.7 8.3 3h3.4l.7 1.7 1.7 1 1.9-.1 1.6 2.8-1 1.6v1.7l1 1.6-1.6 2.8-1.9-.1-1.7 1-.7 1H8.3l-.7-1-1.7-1-1.9.1-1.6-2.8 1-1.6V10l-1-1.6L4 5.6l1.9.1Z' + circle(10, 10.5, 2.5),
    filled: 'M7.3 4.1 8 2.7h4l.7 1.4 1.5.9 1.6-.1q.7 0 1 .6L18.2 8q.3.6-.1 1.2l-.8 1.2v1l.8 1.2q.4.6.1 1.2l-1.4 2.5q-.3.6-1 .6l-1.6-.1-1.5.8L12 18H8l-.7-.4-1.5-.8-1.6.1q-.7 0-1-.6L1.8 13.8q-.3-.6.1-1.2l.8-1.2v-1l-.8-1.2q-.4-.6-.1-1.2l1.4-2.5q.3-.6 1-.6l1.6.1Z' + circle(10, 10.5, 3.1),
  },
  notifications: {
    outline: 'M10 3c-2.8 0-4.7 2-4.7 4.7v1.5q0 1.1-1.5 2.5-.9.9.5.9h11.4q1.4 0 .5-.9-1.5-1.4-1.5-2.5V7.7C14.7 5 12.8 3 10 3Z',
    dots: box(7.5, 15.6, 5, 2.4, 1.2),
    filled: 'M10 2c-3.4 0-5.7 2.4-5.7 5.7V9q0 .9-1.4 2.2c-1.2 1.1-.7 2.4.9 2.4h12.4c1.6 0 2.1-1.3.9-2.4Q15.7 9.9 15.7 9V7.7C15.7 4.4 13.4 2 10 2Z'
      + box(7.5, 15.6, 5, 2.4, 1.2),
  },
  email: {
    outline: box(3, 4.6, 14, 10.8, outerRadius) + 'M3.8 6.5l5.3 4q.9.7 1.8 0l5.3-4',
    filled: box(2, 3.6, 16, 12.8, outerRadius)
      + 'M4.6 6.2q.5-.7 1.3-.2l4.1 3 4.1-3q.8-.5 1.3.2.6.8-.2 1.4L11 10.7q-1 .7-2 0L4.8 7.6q-.8-.6-.2-1.4Z',
  },
  password: {
    outline: circle(7, 7.1, 3.9) + 'M9.8 9.9l6.8 6.8m-2.6-2.6 2.2-2.2',
    filled: 'M7 2.2a4.9 4.9 0 0 1 4.5 6.9l2.7 2.7 1-1q.7-.7 1.4 0t0 1.4l-1 1 1.8 1.8q1.1 1.1 0 2.2t-2.2 0l-5.9-5.9A4.9 4.9 0 1 1 7 2.2Z' + circle(7, 7.1, 1.7),
  },
  lock,
  partner: {
    outline: circle(7.1, 6, 2.7) + 'M13.1 3.9a2.3 2.3 0 1 1 0 4.6M2.9 15.5v-.7q0-3.5 4.2-3.5t4.2 3.5v.7q0 1.2-1.2 1.2h-6q-1.2 0-1.2-1.2ZM14.1 11.2q3 .6 3 3.6v.8q0 1.1-1.1 1.1h-1.6',
    filled: circle(7.1, 6, 3.45) + 'M12.4 3.1a3 3 0 1 1 0 5.8 5.6 5.6 0 0 0 0-5.8ZM2 15.8v-.9q0-4.4 5.1-4.4t5.1 4.4v.9q0 1.9-1.9 1.9H3.9Q2 17.7 2 15.8Zm11.5-5.3q4.5.4 4.5 4.4v.9q0 1.9-1.9 1.9H14q.3-.8.3-1.9v-.9q0-2.7-.8-4.4Z',
  },
  nicknames: {
    outline: 'M3 6q0-3 3-3h8q3 0 3 3v5q0 3-3 3H9l-4.6 3V14Q3 13.5 3 11.4ZM7 8.5h6',
    filled: 'M2 6q0-4 4-4h8q4 0 4 4v5q0 4-4 4H9.5l-4.4 2.8q-1.5.9-1.5-.8v-2.6Q2 13.5 2 11.4Z' + box(6.2, 7.6, 7.6, 2, 1),
  },
  appIcon: {
    outline: box(edge, edge, span, span, outerRadius),
    dots: appIconHeart,
    filled: box(inset, inset, 16, 16, 4.5) + appIconHeart,
  },
  locationSharing: {
    outline: 'M3.6 8.7 16 3.5q1.1-.5.6.6l-5.2 12.3q-.4 1-1 .1l-2.3-4.6-4.6-2.3q-.9-.5.1-.9Z',
    filled: 'M2.9 8.2 16.3 2.6q1.8-.7 1.1 1.1l-5.6 13.4q-.8 1.8-1.8.2L7.6 12.4l-4.9-2.5q-1.6-.9.2-1.7Z',
  },
  signOut: { outline: 'M9 3H6q-3 0-3 3v8q0 3 3 3h3M8 10h9m-4-4 4 4-4 4' },
  share: { outline: 'M5.5 10Q3 10 3 12.5v2Q3 17 5.5 17h9Q17 17 17 14.5v-2Q17 10 14.5 10M10 12.5V3M7 6l3-3 3 3' },
  copy: { outline: copyPath(0),
    filled: 'M2 12V5.5Q2 2 5.5 2H12a1 1 0 0 1 0 2H5.5Q4 4 4 5.5V12a1 1 0 0 1-2 0Z' + box(6, 6, 12, 12, outerRadius) },
  qr: { outline: scanCorners(1), dots: qrTiles(1) },
  scan: { outline: scanCorners(0) + scanDetails(0) },
  info: {
    outline: circle(10, 10, 7) + 'M10 9.7v3.4',
    dots: circle(10, 6.7, 1.1),
  },
  help: {
    outline: circle(10, 10, 7) + 'M7.8 7.8A2.3 2.3 0 1 1 11 10q-1 .5-1 1.1',
    dots: circle(10, 13.6, 1),
    filled: circle(10, 10, 8) + circle(10, 14.2, 1.05)
      + 'M6.7 7.4a3.4 3.4 0 1 1 5 3.3q-.7.4-.7.8a1 1 0 0 1-2 0q0-1.6 1.8-2.6A1.4 1.4 0 1 0 8.7 7.6a1 1 0 0 1-2-.2Z',
  },
  map: {
    outline: 'M3 5.9 7.7 4l4.6 1.9L17 4v10.1L12.3 16l-4.6-1.9L3 16ZM7.7 4v10.1m4.6-8.2V16',
    filled: 'M2 6.4q0-.9.9-1.3L6.6 3.6v11.2l-3.4 1.4Q2 16.7 2 15.4Zm6.6-2.8 2.8 1.2V16l-2.8-1.2Zm4.8 1.2 3.4-1.4Q18 2.9 18 4.2v9q0 .9-.9 1.3L13.4 16Z',
  },
  bookmark: {
    outline: 'M5 6q0-3 3-3h4q3 0 3 3v10q0 1.4-1.2.6L10 14l-3.8 2.6Q5 17.4 5 16Z',
    filled: 'M4 6q0-4 4-4h4q4 0 4 4v10.4q0 2.1-1.8 1.2L10 14.8l-4.2 2.8Q4 18.5 4 16.4Z',
  },
  play: { outline: 'M6 4.8q0-1.4 1.3-.7l8.1 4.8q1.8 1.1 0 2.2l-8.1 4.8q-1.3.7-1.3-.7Z', filled: 'M5 4.6q0-2.2 2-1.1l9.1 5.1q2.3 1.4 0 2.8L7 16.5q-2 1.1-2-1.1Z' },
  pause: { outline: 'M7 4.3v11.4m6-11.4v11.4', filled: box(4.8, 3, 3.7, 14, 1.7) + box(11.5, 3, 3.7, 14, 1.7) },
  stop: { outline: box(4, 4, 12, 12, 2.8), filled: box(3, 3, 14, 14, outerRadius) },
  waveform: { outline: 'M3.5 9v2m3.25-4.5v7M10 3v14m3.25-10.5v7m3.25-4.5v2' },
  eye: {
    outline: 'M3 10c1.8-3.2 4.3-4.8 7-4.8s5.2 1.6 7 4.8c-1.8 3.2-4.3 4.8-7 4.8S4.8 13.2 3 10Z' + circle(10, 10, 1.7),
    filled: 'M2.4 9.1c2-3.2 4.7-4.8 7.6-4.8s5.6 1.6 7.6 4.8q.8.9 0 1.8c-2 3.2-4.7 4.8-7.6 4.8s-5.6-1.6-7.6-4.8q-.8-.9 0-1.8Z' + circle(10, 10, 2.9),
  },
  eyeOff: { outline: 'M3 10q1.3-2.3 3.5-3.6m4-1.2q3.8.2 6.5 4.8a12 12 0 0 1-2.2 2.8m-3.2 1.8q-.8.2-1.6.2-4 0-7-4.8M3 3l14 14' },
} satisfies Record<string, Shape>;

export type IconName = keyof typeof iconShapes;
