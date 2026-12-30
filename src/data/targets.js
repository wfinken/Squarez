// Things to break, in order. Each one turns up once for every rank below, and
// the last target turns up once, to finish the game.
//
// growth          how much tougher each one is than the one before it
// weak / resist   attack types that do double or half damage
// draw            steps on a 56 by 56 grid, in order. Colours are #, o and _.
//   ['rect', colour, x, y, w, h]       ['disc', colour, cx, cy, r]
//   ['bricks', x, y, w, h, bw, bh]     ['dither', colour, x, y, w, h, gap]
//   ['specks', colour, count]          ['craters', count, biggest]
//   ['art', x, y, scale, rows]         ['line', colour, x1, y1, x2, y2]
export const RANKS = [
  { name: '{}', hp: 1 },
  { name: 'Another {}', hp: 1 },
  { name: 'Rude {}', hp: 1 },
  { name: 'Wide {}', hp: 1 },
  { name: 'King {}', hp: 4, king: true },
]

const CROWN = ['art', 18, 0, 2, ['o...o...o.', 'oo.ooo.oo.', 'ooooooooo.', 'ooooooooo.']]
export const KING = [CROWN]

const FACE = ['#_#..#_#', '........', '.######.']

export const TARGETS = [
  {
    id: 'brick', name: 'Brick', weak: 'bonk', growth: 2.7, text: 'It started it.',
    draw: [['rect', '#', 6, 22, 44, 26], ['rect', 'o', 8, 24, 40, 22], ['rect', '_', 17, 30, 4, 5], ['rect', '_', 35, 30, 4, 5], ['rect', '_', 22, 39, 12, 2]],
  },
  {
    id: 'crate', name: 'Crate', weak: 'bonk', resist: 'pew', growth: 2.8, text: 'Contains a smaller crate.',
    draw: [['rect', '#', 8, 10, 40, 40], ['rect', '_', 12, 14, 32, 32], ['rect', 'o', 13, 15, 30, 30], ['line', '#', 12, 14, 43, 45], ['line', '#', 13, 14, 44, 45], ['line', '#', 14, 14, 45, 45], ['line', '#', 43, 14, 12, 45], ['line', '#', 44, 14, 13, 45], ['line', '#', 42, 14, 11, 45]],
  },
  {
    id: 'wall', name: 'Wall', weak: 'boom', resist: 'bonk', growth: 3.1, text: 'Good listener. Bad opinions.',
    draw: [['rect', '_', 2, 4, 52, 48], ['bricks', 2, 4, 52, 48, 12, 7], ['dither', 'o', 4, 26, 24, 12, 2], ['rect', 'o', 30, 12, 10, 5]],
  },
  {
    id: 'vending', name: 'Vending Machine', weak: 'bonk', resist: 'zap', growth: 3.7, text: 'It took your money in 2009. Today it pays.',
    draw: [['rect', '#', 10, 2, 36, 50], ['rect', '_', 13, 5, 23, 34], ['dither', 'o', 15, 7, 19, 6, 2], ['dither', '#', 15, 16, 19, 6, 2], ['rect', 'o', 15, 25, 5, 6], ['rect', 'o', 22, 25, 5, 6], ['rect', '#', 29, 25, 5, 6], ['rect', '_', 39, 8, 4, 12], ['rect', 'o', 39, 23, 4, 4], ['rect', '_', 14, 42, 20, 6], ['rect', '#', 12, 52, 5, 3], ['rect', '#', 39, 52, 5, 3]],
  },
  {
    id: 'bank', name: 'Bank', weak: 'zap', resist: 'bonk', growth: 4.2, text: 'We are not robbing it. We are just breaking it.',
    draw: [['art', 0, 4, 2, ['.............##.............', '..........########..........', '.......##############.......', '....####################....', '.##########################.', '############################']], ['rect', 'o', 24, 8, 8, 5], ['rect', '#', 4, 18, 8, 28], ['rect', '#', 17, 18, 8, 28], ['rect', '#', 31, 18, 8, 28], ['rect', '#', 44, 18, 8, 28], ['dither', 'o', 12, 18, 5, 28, 2], ['dither', 'o', 25, 18, 6, 28, 2], ['dither', 'o', 39, 18, 5, 28, 2], ['rect', '#', 0, 46, 56, 7]],
  },
  {
    id: 'gnome', name: 'Giant Gnome', weak: 'pew', resist: 'boom', growth: 4.4, text: 'It moves when nobody is looking. Everybody look.',
    draw: [['art', 14, 0, 4, ['...o...', '...o...', '..ooo..', '..ooo..', '.ooooo.']], ['rect', 'o', 10, 18, 36, 4], ['rect', '#', 15, 22, 26, 12], ['rect', '_', 19, 25, 4, 4], ['rect', '_', 33, 25, 4, 4], ['rect', 'o', 26, 28, 5, 4], ['rect', '#', 11, 34, 34, 10], ['rect', '#', 17, 44, 22, 5], ['rect', '_', 23, 35, 10, 2], ['dither', 'o', 11, 45, 34, 8, 2], ['rect', 'o', 11, 49, 15, 6], ['rect', 'o', 30, 49, 15, 6]],
  },
  {
    id: 'asteroid', name: 'Asteroid', weak: 'boom', resist: 'zap', growth: 4.2, text: 'It was going to miss. We insisted.',
    draw: [['disc', '#', 28, 29, 24], ['rect', '#', 8, 17, 36, 30], ['craters', 9, 6], ['specks', 'o', 60]],
  },
  {
    id: 'ufo', name: 'UFO', weak: 'pew', resist: 'bonk', growth: 3.4, text: 'They come in peace. We come in pieces.',
    draw: [['disc', 'o', 28, 22, 13], ['rect', '_', 22, 14, 4, 6], ['rect', '_', 31, 14, 4, 6], ['rect', '#', 12, 24, 32, 4], ['rect', '#', 4, 28, 48, 8], ['rect', '#', 12, 36, 32, 4], ['rect', 'o', 9, 30, 4, 4], ['rect', 'o', 20, 30, 4, 4], ['rect', 'o', 32, 30, 4, 4], ['rect', 'o', 43, 30, 4, 4], ['dither', 'o', 20, 41, 16, 13, 2]],
  },
  {
    id: 'moon', name: 'Moon', weak: 'boom', resist: 'pew', growth: 2.2, text: 'We asked it to dim. It did not dim.',
    draw: [['disc', '#', 28, 28, 27], ['craters', 14, 7], ['art', 16, 20, 3, FACE]],
  },
  {
    id: 'sun', name: 'Square Sun', weak: 'zap', resist: 'boom', growth: 1.5, text: 'It is night now. You are welcome.',
    draw: [['dither', 'o', 0, 0, 56, 56, 3], ['rect', 'o', 8, 8, 40, 40], ['rect', '#', 12, 12, 32, 32], ['dither', 'o', 12, 12, 32, 32, 3], ['rect', '_', 18, 22, 8, 5], ['rect', '_', 30, 22, 8, 5], ['line', '_', 16, 22, 40, 22], ['rect', '_', 22, 35, 12, 3]],
  },
  {
    id: 'reality', name: 'Bit of Reality', weak: 'pew', resist: 'zap', growth: 1.35, text: 'Probably not load-bearing.',
    draw: [['dither', '#', 0, 0, 56, 56, 2], ['rect', '#', 4, 4, 22, 14], ['rect', 'o', 30, 2, 20, 20], ['rect', '_', 34, 6, 12, 12], ['rect', '#', 8, 24, 14, 26], ['rect', 'o', 11, 28, 8, 8], ['rect', '#', 28, 28, 24, 24], ['dither', '_', 28, 28, 24, 24, 2], ['rect', 'o', 36, 36, 8, 8], ['specks', '_', 90], ['specks', 'o', 60]],
  },
  {
    id: 'circle', name: 'The Circle', final: true, hp: 12, growth: 1.4, text: 'No corners. No mercy. This is who sent the brick.',
    draw: [['disc', 'o', 28, 28, 27], ['disc', '_', 28, 28, 24], ['disc', '#', 28, 28, 22], ['disc', '_', 28, 28, 10], ['disc', 'o', 28, 28, 7], ['disc', '_', 26, 26, 2], ['line', '_', 12, 14, 26, 20], ['line', '_', 12, 15, 26, 21], ['line', '_', 44, 14, 30, 20], ['line', '_', 44, 15, 30, 21]],
  },
]
