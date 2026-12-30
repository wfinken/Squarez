// Simple players, for tuning the targets and for playing the game in tests.
import { MAYOR } from '../src/game/band.js'
import { THROUGH, emptySpots, preview } from '../src/game/engine.js'

// How promising a spot is for later: partly built squares, bigger ones first.
function potential(state, outfit, cell) {
  let sum = 0
  for (const square of THROUGH[cell]) {
    let same = 0
    let blocked = false
    for (const c of square.cells) {
      if (c === cell || !state.floor[c]) continue
      const other = state.floor[c].outfit
      if (other === outfit || other === MAYOR) same++
      else blocked = true
    }
    if (!blocked) sum += [0.02, 0.6, 4][same] * Math.sqrt(square.area)
    else if (same) sum -= same * 0.3
  }
  return sum
}

export const bots = {
  // Takes any square it sees, and otherwise drops dancers anywhere.
  beginner(state) {
    let best
    for (const cell of emptySpots(state.floor)) {
      state.line.forEach((_, index) => {
        const value = (preview(state, index, cell)?.total ?? 0) + Math.random()
        if (!best || value > best.value) best = { value, index, cell }
      })
    }
    return best
  },
  // Builds towards squares, and passes up small ones when there's time.
  planner(state) {
    const need = (state.target - state.applause) / state.calls
    let best
    for (const cell of emptySpots(state.floor)) {
      state.line.forEach((dancer, index) => {
        const gain = preview(state, index, cell)?.total ?? 0
        const outfit = dancer.outfit
        let value = (gain / need) * 12
        if (!gain) value = outfit === MAYOR ? -5 : potential(state, outfit, cell)
        if (!best || value > best.value) best = { value, index, cell }
      })
    }
    return best
  },
}
