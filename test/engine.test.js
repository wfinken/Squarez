import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BAND } from '../src/game/band.js'
import {
  CALLS, DANCES, N, SKIP_CALLS, SQUARES, createGame, emptySpots, encore, hire, place, preview, skip, swap,
} from '../src/game/engine.js'
import { dancesCleared, record } from '../src/game/storage.js'

const at = (x, y) => y * N + x

// A game with only the given dancers on the floor: [x, y, outfit].
function setUp(dancers, line = [0, 1, 2], extra = {}) {
  const state = createGame('test')
  state.floor.fill(null)
  dancers.forEach(([x, y, outfit], i) => (state.floor[at(x, y)] = { id: 900 + i, outfit }))
  state.line = line.map((outfit, i) => ({ id: 800 + i, outfit }))
  return Object.assign(state, { target: 1e9 }, extra)
}
const three = [[1, 1, 0], [3, 1, 0], [3, 3, 0]]

test('finds every square, tilted ones included', () => {
  assert.equal(SQUARES.length, (N * N * (N * N - 1)) / 12)
  assert.equal(new Set(SQUARES.map((s) => [...s.cells].sort((a, b) => a - b).join())).size, SQUARES.length)
})

test('inside a square means strictly inside', () => {
  const of = (...cells) => SQUARES.find((s) => cells.every((c) => s.cells.includes(c)))
  assert.deepEqual(of(at(0, 0), at(2, 0), at(2, 2), at(0, 2)).inside, [at(1, 1)])
  assert.deepEqual(of(at(1, 0), at(2, 1), at(1, 2), at(0, 1)).inside, [at(1, 1)])
  assert.deepEqual(of(at(0, 0), at(1, 0), at(1, 1), at(0, 1)).inside, [])
})

test('four matching corners score by area and leave the floor', () => {
  const before = setUp(three)
  const { state, events } = place(before, 0, at(1, 3))
  assert.equal(state.applause, 40)
  assert.equal(state.floor.filter(Boolean).length, 0)
  assert.equal(state.calls, before.calls - 1)
  assert.equal(events[1].type, 'squares')
  assert.equal(before.floor.filter(Boolean).length, 3, 'the old state is untouched')
})

test('a tilted square counts', () => {
  const { state } = place(setUp([[2, 0, 1], [4, 2, 1], [2, 4, 1]]), 1, at(0, 2))
  assert.equal(state.applause, 80)
})

test('a square in the wrong outfit does not count', () => {
  const { state } = place(setUp(three), 1, at(1, 3))
  assert.equal(state.applause, 0)
  assert.equal(state.floor.filter(Boolean).length, 4)
})

test('the Mayor matches any outfit', () => {
  assert.equal(place(setUp(three, [4]), 0, at(1, 3)).state.applause, 40)
})

test('two squares at once and streaks both raise the cheer', () => {
  const both = [...three, [1, 5, 0], [3, 5, 0]]
  // The shared corner is (1, 3): one square above it and one below.
  const first = place(setUp(both, [0, 0, 0]), 0, at(1, 3)).state
  assert.equal(first.applause, 80 * 2)
  assert.equal(first.streak, 1)
  const again = { ...first, floor: setUp(three).floor, line: [{ id: 1, outfit: 0 }] }
  assert.equal(preview(again, 0, at(1, 3)).cheer, 2)
})

test('a call without a square ends the streak', () => {
  assert.equal(place(setUp([], [0], { streak: 3 }), 0, 0).state.streak, 0)
})

test('the preview always matches the result', () => {
  let state = createGame('preview')
  for (let i = 0; i < 200 && state.phase === 'dance'; i++) {
    state.target = 1e9
    state.calls = 9
    state.band = Object.keys(BAND).map((id) => ({ id, outfit: 1, grown: 2 }))
    const cells = emptySpots(state.floor)
    const cell = cells.find((c) => preview(state, 0, c)) ?? cells[(i * 7) % cells.length]
    const expected = preview(state, 0, cell)?.total ?? 0
    const after = place(state, 0, cell).state
    assert.equal(after.applause - state.applause, expected)
    state = after
  }
})

test('a do-si-do can finish a square without using a call', () => {
  const before = setUp([...three, [1, 3, 1], [6, 6, 0]])
  const { state } = swap(before, at(1, 3), at(6, 6))
  assert.equal(state.applause, 40)
  assert.equal(state.calls, before.calls)
  assert.equal(state.swaps, 0)
  assert.equal(state.floor[at(6, 6)].outfit, 1)
  assert.equal(swap(state, at(6, 6), at(1, 3)).state, state)
})

const withBand = (member, extra) => {
  const id = typeof member === 'string' ? member : member.id
  return setUp(three, [0, 0, 1], { band: [typeof member === 'string' ? { id } : member], ...extra })
}
const worth = (state) => preview(state, 0, at(1, 3)).total

test('musicians change what a square is worth', () => {
  assert.equal(worth(withBand('horse')), 60)
  assert.equal(worth(withBand('cow')), 120)
  assert.equal(worth(withBand('cow', { scored: true })), 40)
  assert.equal(worth(withBand('frog', { calls: 6 })), 40)
  assert.equal(worth(withBand('frog', { calls: 5 })), 80)
  assert.equal(worth(withBand('pig')), 40 + 4 * 3)
  assert.equal(worth(withBand('raccoon', { streak: 2 })), 200)
  assert.equal(worth(withBand({ id: 'rooster', outfit: 0 })), 160)
  assert.equal(worth(withBand({ id: 'rooster', outfit: 1 })), 40)
  assert.equal(worth(withBand({ id: 'cat', grown: 10 })), 70)
})

test('the owl keeps the finishing dancer on the floor', () => {
  const { state } = place(withBand('owl'), 0, at(1, 3))
  assert.deepEqual(state.floor.flatMap((s, c) => (s ? [c] : [])), [at(1, 3)])
})

test('the mouse needs three matching corners and any fourth dancer', () => {
  assert.equal(preview(withBand('mouse'), 2, at(1, 3)).total, 20)
  assert.equal(preview(setUp(three), 2, at(1, 3)), null)
})

test('reaching the target opens the interval, and spare calls carry over', () => {
  const { state } = place(setUp(three, [0], { target: 40 }), 0, at(1, 3))
  assert.equal(state.phase, 'interval')
  assert.equal(state.offers.length, 3)
  assert.equal(state.carry, 5)
  const hired = hire(state, 0)
  assert.equal(hired.dance, 2)
  assert.equal(hired.band.length, 1)
  assert.equal(skip(state).calls, CALLS + 5 + SKIP_CALLS)
})

test('a full band has to give someone up', () => {
  const band = ['goose', 'goat', 'bear', 'pig', 'cat'].map((id) => ({ id, grown: 0 }))
  const { state } = place(setUp(three, [0], { target: 40, band }), 0, at(1, 3))
  assert.equal(hire(state, 0), state)
  const hired = hire(state, 0, 2)
  assert.equal(hired.band.length, 5)
  assert.equal(hired.band[2].id, state.offers[0].id)
})

test('running out of calls ends the night', () => {
  const { state } = place(setUp([], [0], { calls: 1 }), 0, 0)
  assert.equal(state.phase, 'over')
  assert.equal(state.reason, 'calls')
})

test('every line holds dancers through every twist', () => {
  for (let seed = 0; seed < 40; seed++) {
    let state = createGame(`run-${seed}`)
    for (let i = 0; i < 12; i++) {
      assert.ok(state.line.length >= 2)
      assert.ok(emptySpots(state.floor).length > 0)
      state = place({ ...state, applause: 1e9 }, 0, emptySpots(state.floor)[0]).state
      if (state.phase === 'won') state = encore(state)
      else state = i % 2 && state.band.length < 5 ? hire(state, 1) : skip(state)
    }
    assert.ok(state.dance > DANCES)
  }
})

test('the same seed deals the same night', () => {
  const run = () => {
    let state = createGame('daily-2026-12-30', 'daily')
    while (state.phase === 'dance') state = place(state, 0, emptySpots(state.floor)[0]).state
    return state
  }
  assert.deepEqual(run(), run())
})

test('records count an encore as part of the same night', () => {
  const none = { nights: 0, wins: 0, best: 0, furthest: 0, bestCall: 0, squares: 0, daily: {} }
  const won = { ...createGame('daily-2026-12-30', 'daily'), phase: 'won', dance: 9, total: 500 }
  won.stats.squares = 10
  const first = record(none, won)
  const later = { ...structuredClone(won), phase: 'over', dance: 11, total: 900, countedSquares: 10 }
  later.stats.squares = 14
  const second = record(first, later, true)
  assert.equal(dancesCleared(later), 10)
  assert.deepEqual(
    [second.nights, second.wins, second.best, second.furthest, second.squares],
    [1, 1, 900, 10, 14],
  )
  assert.deepEqual(second.daily, { '2026-12-30': { total: 900, dances: 10 } })
})
