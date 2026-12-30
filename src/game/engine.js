// The rules of Squarez. No drawing, no timers, and every random choice comes
// from the seed. Actions take a state and return { state, events }.
import { BAND, MAYOR, TWISTS } from './band.js'
import { hash, next, pick, shuffle } from './random.js'

export const N = 7
export const DANCES = 9
export const CHAIRS = 5
export const CALLS = 14
export const LINE = 3
export const MAX_CARRY = 5
export const SKIP_CALLS = 4
export const TARGETS = [120, 250, 450, 800, 1200, 1700, 2400, 3300, 4500]

// Every square on the floor, tilted ones included. (dx, dy) is one side.
export const SQUARES = []
export const THROUGH = Array.from({ length: N * N }, () => [])
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    for (let dx = 1; dx < N; dx++) {
      for (let dy = 0; dx + dy < N; dy++) {
        // Corners run clockwise from (x, y), which is the topmost.
        const points = [[x, y], [x + dx, y + dy], [x + dx - dy, y + dy + dx], [x - dy, y + dx]]
        if (points.some(([px, py]) => px < 0 || py < 0 || px >= N || py >= N)) continue
        const inside = []
        for (let c = 0; c < N * N; c++) {
          const cx = c % N
          const cy = Math.floor(c / N)
          const within = points.every(([px, py], i) => {
            const [qx, qy] = points[(i + 1) % 4]
            return (qx - px) * (cy - py) - (qy - py) * (cx - px) > 0
          })
          if (within) inside.push(c)
        }
        const square = {
          cells: points.map(([px, py]) => py * N + px),
          area: dx * dx + dy * dy,
          width: dx + dy + 1,
          tilted: dy > 0,
          inside,
        }
        SQUARES.push(square)
        for (const cell of square.cells) THROUGH[cell].push(square)
      }
    }
  }
}

const isDancer = (spot) => spot?.outfit !== undefined
const has = (state, id) => state.band.some((m) => m.id === id)
const member = (state, id) => state.band.find((m) => m.id === id)

export function target(dance) {
  if (dance <= DANCES) return TARGETS[dance - 1]
  return Math.round((TARGETS[DANCES - 1] * 1.5 ** (dance - DANCES)) / 100) * 100
}

export const lineSize = (state) => LINE + (has(state, 'fox') ? 1 : 0) - (state.twist === 'shy' ? 1 : 0)

function twistFor(streams, dance, last) {
  if (dance % 3) return null
  return pick(streams, 'twist', Object.keys(TWISTS).filter((id) => id !== last))
}

function draw(state) {
  while (state.line.length < lineSize(state)) {
    if (!state.bag.length) {
      const bag = [MAYOR]
      for (let outfit = 0; outfit < 4; outfit++) bag.push(outfit, outfit, outfit, outfit)
      state.bag = shuffle(state.streams, 'bag', bag)
    }
    state.line.push({ id: state.nextId++, outfit: state.bag.pop() })
  }
}

export const emptySpots = (floor) => floor.flatMap((spot, cell) => (spot ? [] : [cell]))

function startDance(state, bonusCalls) {
  state.phase = 'dance'
  state.twist = state.nextTwist
  state.nextTwist = twistFor(state.streams, state.dance + 1, state.twist ?? state.lastTwist)
  if (state.twist) state.lastTwist = state.twist
  state.target = target(state.dance)
  state.applause = 0
  state.streak = 0
  state.scored = false
  state.swaps = 1
  state.calls = CALLS + bonusCalls + (has(state, 'rabbit') ? 3 : 0) - (state.twist === 'early' ? 3 : 0)
  state.line = state.line.slice(0, lineSize(state))
  draw(state)
  // Always leave a little room, however crowded the floor is.
  const room = shuffle(state.streams, 'twist', emptySpots(state.floor)).slice(8)
  if (state.twist === 'hay') for (const cell of room.slice(0, 5)) state.floor[cell] = { thing: 'hay' }
  if (state.twist === 'cow' && room.length) state.floor[room[0]] = { thing: 'cow' }
}

export function createGame(seed, mode = 'free') {
  const state = {
    version: 1,
    seed,
    mode,
    streams: Object.fromEntries(['bag', 'offer', 'twist', 'cow'].map((s) => [s, hash(`${seed}/${s}`)])),
    dance: 1,
    total: 0,
    floor: Array(N * N).fill(null),
    line: [],
    bag: [],
    nextId: 1,
    band: [],
    offers: [],
    twist: null,
    nextTwist: null,
    lastTwist: null,
    stats: { squares: 0, calls: 0, bestCall: 0, biggest: 0 },
  }
  startDance(state, 0)
  // A few early arrivals, one of each outfit, so the first call isn't on a bare floor.
  shuffle(state.streams, 'bag', emptySpots(state.floor)).slice(0, 4).forEach((cell, outfit) => {
    state.floor[cell] = { id: state.nextId++, outfit }
  })
  return state
}

// Which outfit a square is danced in, or null if it isn't a square yet.
function match(floor, square, threeWillDo) {
  const spots = square.cells.map((cell) => floor[cell])
  if (!spots.every(isDancer)) return null
  const counts = [0, 0, 0, 0]
  let mayors = 0
  for (const { outfit } of spots) {
    if (outfit === MAYOR) mayors++
    else counts[outfit]++
  }
  const most = Math.max(...counts)
  if (most + mayors === 4) return { outfit: most ? counts.indexOf(most) : MAYOR, half: false }
  if (threeWillDo && most + mayors === 3) return { outfit: counts.indexOf(most), half: true }
  return null
}

// Scores the squares that pass through the given cells.
function score(state, floor, cells) {
  const found = [...new Set(cells.flatMap((cell) => THROUGH[cell]))].flatMap((square) => {
    const matched = match(floor, square, has(state, 'mouse'))
    return matched ? [{ ...square, ...matched }] : []
  })
  if (!found.length) return null

  const crowd = floor.filter(isDancer).length
  const squares = found.map((square) => {
    let points = square.area * 10
    if (has(state, 'goat') && square.area === 1) points += 60
    if (has(state, 'pig')) points += crowd * 3
    if (has(state, 'cat')) points += member(state, 'cat').grown * 3
    if (has(state, 'sheep')) points += square.inside.filter((c) => isDancer(floor[c])).length * 25
    if (has(state, 'goose') && square.tilted) points *= 2
    if (square.half) points = Math.round(points / 2)
    if (state.twist === 'judge' && square.area <= 2) points = 0
    return { ...square, points }
  })

  const extra = squares.length - 1
  let cheer = 1 + extra * (has(state, 'dog') ? 3 : 1) + state.streak * (has(state, 'raccoon') ? 2 : 1)
  if (has(state, 'bear') && squares.some((s) => s.width >= 5)) cheer += 3
  if (has(state, 'rooster')) {
    const { outfit } = member(state, 'rooster')
    if (squares.some((s) => s.outfit === outfit || s.outfit === MAYOR)) cheer += 3
  }
  if (has(state, 'horse')) cheer *= 1.5
  if (has(state, 'frog') && state.calls <= 5) cheer *= 2
  if (has(state, 'cow') && !state.scored) cheer *= 3

  const points = squares.reduce((sum, s) => sum + s.points, 0)
  return { squares, points, cheer, total: Math.round(points * cheer) }
}

function moved(state, from, to) {
  const floor = [...state.floor]
  ;[floor[from], floor[to]] = [floor[to], floor[from]]
  return floor
}

function placed(state, index, cell) {
  const floor = [...state.floor]
  floor[cell] = state.line[index]
  return floor
}

export const canPlace = (state, index, cell) =>
  state.phase === 'dance' && state.calls > 0 && Boolean(state.line[index]) && !state.floor[cell]

export const canSwap = (state, from, to) =>
  state.phase === 'dance' && state.swaps > 0 && from !== to && isDancer(state.floor[from]) && isDancer(state.floor[to])

// What a move would score, or null. This is the same sum the move itself uses.
export const preview = (state, index, cell) =>
  canPlace(state, index, cell) ? score(state, placed(state, index, cell), [cell]) : null

export const previewSwap = (state, from, to) =>
  canSwap(state, from, to) ? score(state, moved(state, from, to), [from, to]) : null

function applyScore(state, result, stays) {
  const leaving = new Set(result.squares.flatMap((s) => s.cells))
  if (has(state, 'owl')) for (const cell of stays) leaving.delete(cell)
  const dancers = Object.fromEntries(result.squares.flatMap((s) => s.cells).map((c) => [c, state.floor[c]]))
  for (const cell of leaving) state.floor[cell] = null
  state.applause += result.total
  state.total += result.total
  state.scored = true
  state.streak++
  state.stats.squares += result.squares.length
  state.stats.bestCall = Math.max(state.stats.bestCall, result.total)
  state.stats.biggest = Math.max(state.stats.biggest, ...result.squares.map((s) => s.width))
  const cat = member(state, 'cat')
  if (cat) cat.grown += result.squares.length
  return { type: 'squares', ...result, dancers }
}

function moveCow(state) {
  const from = state.floor.findIndex((spot) => spot?.thing === 'cow')
  if (from < 0) return
  const near = emptySpots(state.floor).filter(
    (c) => Math.abs((c % N) - (from % N)) <= 1 && Math.abs(Math.floor(c / N) - Math.floor(from / N)) <= 1,
  )
  if (!near.length) return
  const to = pick(state.streams, 'cow', near)
  state.floor[to] = state.floor[from]
  state.floor[from] = null
}

function makeOffers(state) {
  const free = Object.keys(BAND).filter((id) => !has(state, id))
  state.offers = shuffle(state.streams, 'offer', free).slice(0, 3).map((id) => {
    const offer = { id }
    // Always draw, so the stream doesn't depend on who turned up.
    const outfit = Math.floor(next(state.streams, 'offer') * 4)
    if (id === 'rooster') offer.outfit = outfit
    if (id === 'cat') offer.grown = 0
    return offer
  })
}

function settle(state, events) {
  if (state.applause >= state.target) {
    state.floor = state.floor.map((spot) => (spot?.thing ? null : spot))
    state.carry = Math.min(state.calls, MAX_CARRY)
    if (state.dance === DANCES) {
      state.phase = 'won'
      state.offers = []
    } else {
      state.phase = 'interval'
      makeOffers(state)
    }
    events.push({ type: 'cleared' })
  } else if (state.calls === 0 || !emptySpots(state.floor).length) {
    state.phase = 'over'
    state.reason = state.calls === 0 ? 'calls' : 'full'
    events.push({ type: 'over' })
  }
}

export function place(previous, index, cell) {
  if (!canPlace(previous, index, cell)) return { state: previous, events: [] }
  const state = structuredClone(previous)
  const events = [{ type: 'place', cell }]
  const result = preview(state, index, cell)
  state.floor = placed(state, index, cell)
  state.line.splice(index, 1)
  if (result) events.push(applyScore(state, result, [cell]))
  else state.streak = 0
  state.calls--
  state.stats.calls++
  draw(state)
  moveCow(state)
  settle(state, events)
  return { state, events }
}

// A do-si-do: two dancers trade places. It doesn't use a call or end a streak.
export function swap(previous, from, to) {
  if (!canSwap(previous, from, to)) return { state: previous, events: [] }
  const state = structuredClone(previous)
  const events = [{ type: 'swap', from, to }]
  const result = previewSwap(state, from, to)
  state.floor = moved(state, from, to)
  state.swaps--
  if (result) events.push(applyScore(state, result, [from, to]))
  settle(state, events)
  return { state, events }
}

// Hire an offered musician. With every chair taken, say which one to give up.
export function hire(previous, offer, chair = previous.band.length) {
  if (previous.phase !== 'interval' || !previous.offers[offer]) return previous
  if (chair < 0 || chair >= CHAIRS || chair > previous.band.length) return previous
  const state = structuredClone(previous)
  state.band[chair] = state.offers[offer]
  return nextDance(state, state.carry)
}

export function skip(previous) {
  if (previous.phase !== 'interval') return previous
  const state = structuredClone(previous)
  return nextDance(state, state.carry + SKIP_CALLS)
}

// After the ninth dance, keep going for as long as the crowd will have you.
export function encore(previous) {
  if (previous.phase !== 'won') return previous
  const state = structuredClone(previous)
  return nextDance(state, state.carry)
}

function nextDance(state, calls) {
  state.offers = []
  state.dance++
  startDance(state, calls)
  return state
}
