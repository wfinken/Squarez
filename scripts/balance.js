// A bot plays through the game and reports when things happen.
// Usage: npm run balance -- [hours] [pokes a second]
// Try a dial without editing it: TRY='{"baseHp":20}' npm run balance
import process from 'node:process'
import {
  FINAL_LEVEL, bestBuy, buyPerk, buyUnit, buyUpgrade, catchShiny, cubeUp, levelInfo, newGame, openUpgrades,
  pendingCorners, pendingCubes, perkCost, perkMaxed, poke, reachable, squareOne, startHype, stats, tick, unitCost,
} from '../src/game/engine.js'
import { CONFIG } from '../src/data/config.js'
import { CUBE_PERKS } from '../src/data/perks.js'
import { NODE_LIST } from '../src/game/tree.js'

const hours = Number(process.argv[2] ?? 24)
const pokes = Number(process.argv[3] ?? 2)
Object.assign(CONFIG, JSON.parse(process.env.TRY ?? '{}'))
const game = newGame()
const clock = (t) => `${Math.floor(t / 3600)}h${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}`
const log = (...words) => console.log(clock(game.all.time).padStart(6), ...words)

let best = 0
let lastBreak = 0
let slowest = 0
let met = 0
let quiet = 0
let longestQuiet = 0
let cornersSoFar = 0 // since the last cubing

for (let t = 0; t < hours * 3600; t++) {
  const events = tick(game, 1)
  // Pokes for the first ten minutes of every hour, like a person might.
  if (t % 3600 < 600 || t < 2400) for (let i = 0; i < pokes; i++) events.push(...poke(game, () => 0.5).events)
  if (t % 120 === 119 && t % 3600 < 1800) catchShiny(game)
  startHype(game)

  let bought = 0
  for (const u of openUpgrades(game)) if (buyUpgrade(game, u.id)) bought++
  for (let i = 0; i < 30; i++) {
    const unit = bestBuy(game)
    if (!unit) break
    const s = stats(game)
    const upgrade = openUpgrades(game)[0]
    // Save up for an upgrade when it's close.
    if (upgrade && upgrade.cost < s.carry * 20 && unitCost(game, unit, 1, s) > game.run.dust * 0.1) break
    if (!buyUnit(game, unit)) break
    bought++
  }
  quiet = bought ? 0 : quiet + 1
  longestQuiet = Math.max(longestQuiet, quiet)
  if (game.met.length > met) {
    met = game.met.length
    log(`  met ${game.met.at(-1)} at level ${game.run.level}`)
  }
  for (const e of events) {
    if (e.type !== 'broken') continue
    slowest = Math.max(slowest, game.run.time - lastBreak)
    lastBreak = game.run.time
    if (e.level >= best) {
      best = e.level + 1
      if (e.king || e.final) log(`broke ${e.name}, squad ${Object.values(game.run.units).reduce((a, b) => a + b, 0)}`)
    }
  }

  const cubes = pendingCubes(game)
  const gain = pendingCorners(game)
  const stalled = game.run.time - lastBreak > 240
  if (cubes > 0 && stalled && cubes >= Math.max(1, game.cubes)) {
    log(`CUBE UP for ${cubes} at ${levelInfo(game.run.level).name}, level ${game.run.level} (goal ${FINAL_LEVEL})`)
    cubeUp(game)
    cornersSoFar = 0
    best = 0
  } else if (gain && stalled && (gain >= cornersSoFar * 0.3 || game.run.time > 5400)) {
    log(`square one +${gain} corners at level ${game.run.level}, run took ${clock(game.run.time)}, slowest wait for a break ${Math.round(slowest / 60)}m`)
    squareOne(game)
    cornersSoFar += gain
  } else continue
  lastBreak = 0
  slowest = 0
  // Buys whatever's cheapest, and leaves the keystones to people with taste.
  for (const [kind, list] of [['cubes', CUBE_PERKS], ['corners', NODE_LIST.filter((n) => n.kind !== 'key')]]) {
    for (;;) {
      const open = list.filter((p) => !perkMaxed(game, kind, p) && (kind === 'cubes' || reachable(game, p.id)))
      const cheap = open.sort((a, b) => perkCost(game, kind, a) - perkCost(game, kind, b))[0]
      if (!cheap || !buyPerk(game, kind, cheap.id)) break
    }
  }
}
log(`level ${game.run.level}, best ${game.all.best}, resets ${game.all.resets}, cubings ${game.all.cubings}, achievements ${game.achievements.length}`)
console.log(`longest stretch with nothing to buy: ${Math.round(longestQuiet / 60)}m`)
