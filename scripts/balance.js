// Plays many games with simple bots, to see how hard the targets are.
// Usage: npm run balance -- [games]
import process from 'node:process'
import { CHAIRS, createGame, hire, place, skip } from '../src/game/engine.js'
import { bots } from './bots.js'

const games = Number(process.argv[2] ?? 200)

for (const [name, choose] of Object.entries(bots)) {
  const reached = Array(10).fill(0)
  const totals = []
  let calls = 0
  let full = 0
  for (let i = 0; i < games; i++) {
    let state = createGame(`balance-${i}`)
    while (state.phase === 'dance' || state.phase === 'interval') {
      if (state.phase === 'dance') {
        const move = choose(state)
        state = place(state, move.index, move.cell).state
      } else {
        reached[state.dance]++
        state = state.band.length < CHAIRS ? hire(state, 0) : skip(state)
      }
    }
    if (state.phase === 'won') reached[9]++
    if (state.reason === 'full') full++
    totals.push(state.total)
    calls += state.stats.calls
  }
  totals.sort((a, b) => a - b)
  console.log(name, 'cleared dance 1 to 9 (%):', reached.slice(1).map((n) => Math.round((n / games) * 100)).join(' '))
  console.log(`  median applause ${totals[games >> 1]}, calls a game ${Math.round(calls / games)}, floor full ${full}`)
}
