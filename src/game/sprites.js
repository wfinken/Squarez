// Turns the drawings in src/data into pixels.
import { KING } from '../data/targets.js'

export const SIZE = 56 // targets are this many pixels a side
const CODE = { '.': 0, '#': 1, o: 2, _: 3 }

export function parseArt(rows) {
  const w = Math.max(...rows.map((r) => r.length))
  const pixels = new Uint8Array(w * rows.length)
  rows.forEach((row, y) => [...row].forEach((c, x) => (pixels[y * w + x] = CODE[c] ?? 0)))
  return { w, h: rows.length, pixels }
}

// Shots and other bits that belong to the scene rather than the squad.
export const PROPS = {
  dot: ['ooo'],
  guy: ['oooo', '#_#_', '####', '####'],
  bomb: ['.o.', '###', '###', '.#.'],
  rocket: ['o##..', 'oo###', 'o##..'],
  paper: ['####', '#__#', '####'],
  egg: ['.##.', '####', '####', '.oo.'],
  hut: [
    '........oo........', '......oo##oo......', '....oo######oo....', '..oo##########oo..', 'oo##############oo',
    '.################.', '.###____##oo####.', '.###____##oo####.', '.###____########.', '.###____########.', '.###____########.', '.###____########.',
  ],
  shiny: ['#...........#', '##.ooooooo.##', '###o#####o###', '###o#o#o#o###', '.##o#####o##.', '...o##o##o...', '...ooooooo...'],
  finger: ['.##....', '#oo#...', '#oo#...', '#oo###.', '#ooooo#', '#ooooo#', '.#ooo#.'],
}

// A tiny generator, so a target always looks the same.
function seeded(text) {
  let h = 7
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296
  }
}

const STEPS = {
  rect(set, _, c, x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c)
  },
  disc(set, _, c, cx, cy, r) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) set(cx + i, cy + j, c)
  },
  dither(set, _, c, x, y, w, h, gap) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) % gap === 0) set(i, j, c)
  },
  line(set, _, c, x1, y1, x2, y2) {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1)
    for (let i = 0; i <= n; i++) set(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), c)
  },
  bricks(set, _, x, y, w, h, bw, bh) {
    for (let j = 0; j < h; j++) {
      const shift = Math.floor(j / bh) % 2 ? bw / 2 : 0
      for (let i = 0; i < w; i++) if (j % bh && (i + shift) % bw) set(x + i, y + j, '#')
    }
  },
  specks(set, random, c, count, get) {
    for (let i = 0; i < count; i++) {
      const x = Math.floor(random() * SIZE)
      const y = Math.floor(random() * SIZE)
      if (get(x, y)) set(x, y, c)
    }
  },
  craters(set, random, count, biggest, get) {
    for (let i = 0; i < count; i++) {
      const cx = 6 + Math.floor(random() * (SIZE - 12))
      const cy = 6 + Math.floor(random() * (SIZE - 12))
      const r = 2 + Math.floor(random() * (biggest - 1))
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          const d = x * x + y * y
          if (d <= r * r && get(cx + x, cy + y)) set(cx + x, cy + y, d > (r - 1.4) ** 2 && x + y < 0 ? '_' : 'o')
        }
      }
    }
  },
  art(set, _, x, y, scale, rows) {
    rows.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && STEPS.rect(set, _, c, x + i * scale, y + j * scale, scale, scale)))
  },
}

export function drawTarget(target, { king = false, wide = false } = {}) {
  const pixels = new Uint8Array(SIZE * SIZE)
  const random = seeded(target.id)
  const get = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && pixels[y * SIZE + x]
  const set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) pixels[y * SIZE + x] = CODE[c]
  }
  for (const [step, ...args] of king ? [...target.draw, ...KING] : target.draw) STEPS[step](set, random, ...args, get)
  if (!wide) return { w: SIZE, h: SIZE, pixels }
  const w = SIZE + 24
  const stretched = new Uint8Array(w * SIZE)
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < w; x++) stretched[y * w + x] = pixels[y * SIZE + Math.floor((x * SIZE) / w)]
  return { w, h: SIZE, pixels: stretched }
}

// A 3 by 5 font. Each number is one row of three pixels, top to bottom.
const GLYPHS = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447',
  M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716',
  '.': '00002', ',': '00024', '!': '22202', '?': '61202', "'": '22000', '+': '02720', '-': '00700',
}
export function eachTextPixel(text, plot) {
  let x = 0
  for (const c of text.toUpperCase()) {
    const glyph = GLYPHS[c]
    if (glyph) {
      for (let y = 0; y < 5; y++) for (let i = 0; i < 3; i++) if (Number(glyph[y]) & (4 >> i)) plot(x + i, y)
    }
    x += c === ' ' ? 3 : 4
  }
}
export const textWidth = (text) => [...text].reduce((w, c) => w + (c === ' ' ? 3 : 4), -1)
