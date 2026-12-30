// The rules. Everything here runs on numbers from src/data, with no drawing and
// no clock of its own: tick(game, seconds) moves the game along.
import { CONFIG } from '../data/config.js'
import { CUBE_PERKS, SHINIES } from '../data/perks.js'
import { RANKS, TARGETS } from '../data/targets.js'
import { UNITS } from '../data/units.js'
import { UPGRADES } from '../data/upgrades.js'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { NODES, NODE_LIST } from './tree.js'

const PERKS = { corners: NODE_LIST, cubes: CUBE_PERKS }

export const FIGHTERS = UNITS.filter((u) => u.type !== 'haul')
export const HAULERS = UNITS.filter((u) => u.type === 'haul')
export const UNIT = Object.fromEntries(UNITS.map((u) => [u.id, u]))
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]))
const ORDINARY = TARGETS.filter((t) => !t.final)
export const FINAL_LEVEL = ORDINARY.length * RANKS.length

const freshRun = () => ({
  dust: 0, pile: 0, level: 0, hp: levelInfo(0).hp, wait: 0, units: {}, upgrades: [],
  hype: 0, hyped: 0, buffs: [], pending: 0, time: 0, earned: 0,
})

export function newGame() {
  return {
    version: 1,
    run: freshRun(),
    corners: 0,
    cubes: 0,
    perks: { corners: {}, cubes: {} },
    achievements: [],
    met: [],
    auto: { foreman: true, buyer: true },
    all: { time: 0, pokes: 0, crits: 0, earned: 0, broken: 0, best: 0, resets: 0, cubings: 0, shinies: 0, hypes: 0, corners: 0, wins: 0, cubeBest: 0 },
  }
}

// Health multiplies by `growth`, which each target sets for its own five ranks.
const health = []
function baseHealth(level) {
  while (health.length <= level) {
    const step = health.length % (FINAL_LEVEL + 1)
    const target = step === FINAL_LEVEL ? TARGETS.at(-1) : ORDINARY[Math.floor(step / RANKS.length)]
    health.push(health.length ? health.at(-1) * target.growth : CONFIG.baseHp)
  }
  return health[level]
}

// What stands at a level. Past the Circle, the whole parade comes round again.
export function levelInfo(level) {
  const lap = Math.floor(level / (FINAL_LEVEL + 1))
  const step = level % (FINAL_LEVEL + 1)
  const base = baseHealth(level)
  if (step === FINAL_LEVEL) {
    const target = TARGETS.find((t) => t.final)
    return { target, rank: null, name: lap ? `${target.name}, Again` : target.name, hp: base * target.hp, king: false, lap }
  }
  const target = ORDINARY[Math.floor(step / RANKS.length)]
  const rank = RANKS[step % RANKS.length]
  return { target, rank, name: rank.name.replace('{}', target.name), hp: base * rank.hp * (target.hp ?? 1), king: Boolean(rank.king), lap }
}

export const perkLevel = (game, kind, id) => game.perks[kind][id] ?? 0

export function milestones(count) {
  const list = CONFIG.milestones
  const last = list.at(-1)
  return list.filter((m) => count >= m).length + Math.max(0, Math.floor((count - last) / 50))
}
export const nextMilestone = (count) =>
  CONFIG.milestones.find((m) => m > count) ?? (Math.floor(count / 50) + 1) * 50

// Works out every number that upgrades, perks and buffs can change.
export function stats(game) {
  const { run } = game
  const add = {}
  const mul = {}
  const apply = (effects, times = 1) => {
    for (const { on, x, add: plus, per } of effects) {
      if (plus !== undefined) add[on] = (add[on] ?? 0) + plus * times
      else mul[on] = (mul[on] ?? 1) * (per ? 1 + x * (run.units[per] ?? 0) : x) ** times
    }
  }
  for (const id of run.upgrades) apply(UPGRADE[id].effects)
  for (const kind of ['corners', 'cubes']) {
    for (const perk of PERKS[kind]) if (game.perks[kind][perk.id]) apply(perk.effects, game.perks[kind][perk.id])
  }
  for (const buff of run.buffs) apply(SHINIES.find((s) => s.id === buff.id)?.effects ?? [])

  const out = {}
  for (const [key, base] of Object.entries(CONFIG.stats)) out[key] = (base + (add[key] ?? 0)) * (mul[key] ?? 1)
  if (out['hype.always']) out.speed *= (1 + out['hype.x']) / 2
  else if (run.hyped > 0) out.speed *= out['hype.x']
  const everyone = (mul.all ?? 1)
    * (1 + game.achievements.length * CONFIG.achievementBoost)
    * (1 + out['pile.power'] * Math.log10(1 + run.pile))
    * out['nothing.x'] ** out.nothing

  const { target } = levelInfo(run.level)
  out.each = {} // damage or dust a second from one of each unit
  out.dps = 0
  out.carry = out['haul.free'] * out.haul
  for (const unit of UNITS) {
    const count = run.units[unit.id] ?? 0
    let each = (unit.dmg ?? unit.carry) * unit.rate * (mul[unit.id] ?? 1) * out['milestone.x'] ** milestones(count) * out.speed
    if (unit.type === 'haul') {
      each *= out.haul
      out.carry += each * count
    } else {
      each *= (mul[unit.type] ?? 1) * everyone * matchup(unit.type, target, out)
      out.dps += each * count
    }
    out.each[unit.id] = each
  }
  if (out.teleport) out.carry = Infinity
  out.poke = (out['poke.dmg'] * everyone + out['poke.share'] * out.dps) * out['poke.all']
  return out
}

function matchup(type, target, s) {
  if (target.weak === type) return CONFIG.weak * s.weak
  return target.resist === type ? CONFIG.resist * s.resist : 1
}

// Prices
export function unitCost(game, unit, count, s = stats(game)) {
  const owned = game.run.units[unit.id] ?? 0
  return unit.cost * s.cost * unit.growth ** owned * ((unit.growth ** count - 1) / (unit.growth - 1))
}
export function affordable(game, unit, s = stats(game)) {
  const first = unitCost(game, unit, 1, s)
  if (game.run.dust < first) return 0
  return Math.floor(Math.log(1 + (game.run.dust * (unit.growth - 1)) / first) / Math.log(unit.growth) + 1e-9)
}
export const perkCost = (game, kind, perk) => Math.ceil(perk.cost * perk.growth ** perkLevel(game, kind, perk.id))
// A skill needs a neighbour you already have, working out from the middle.
export const reachable = (game, id) =>
  NODES[id].links.some((other) => other === 'start' || perkLevel(game, 'corners', other) > 0)
export const perkMaxed = (game, kind, perk) => perk.max !== undefined && perkLevel(game, kind, perk.id) >= perk.max

export const meets = (game, needs = {}) =>
  Object.entries(needs).every(([key, n]) => (key === 'level' ? game.run.level >= n : (game.run.units[key] ?? 0) >= n))

export const openUpgrades = (game) =>
  UPGRADES.filter((u) => !game.run.upgrades.includes(u.id) && meets(game, u.needs)).sort((a, b) => a.cost - b.cost)

// Units you've met, plus the next one along as a mystery.
export function visibleUnits(game) {
  const next = UNITS.findIndex((u) => !game.met.includes(u.id))
  return next < 0 ? UNITS : UNITS.slice(0, next + 1)
}

// Buying. Each returns whether anything changed.
export function buyUnit(game, unit, count = 1) {
  const cost = unitCost(game, unit, count)
  if (count < 1 || cost > game.run.dust) return false
  game.run.dust -= cost
  game.run.units[unit.id] = (game.run.units[unit.id] ?? 0) + count
  if (!game.met.includes(unit.id)) game.met.push(unit.id)
  return true
}
export function buyUpgrade(game, id) {
  const upgrade = UPGRADE[id]
  if (!upgrade || game.run.upgrades.includes(id) || upgrade.cost > game.run.dust || !meets(game, upgrade.needs)) return false
  game.run.dust -= upgrade.cost
  game.run.upgrades.push(id)
  return true
}
export function buyPerk(game, kind, id) {
  const perk = PERKS[kind].find((p) => p.id === id)
  const cost = perkCost(game, kind, perk)
  if (perkMaxed(game, kind, perk) || game[kind] < cost || (kind === 'corners' && !reachable(game, id))) return false
  game[kind] -= cost
  game.perks[kind][id] = perkLevel(game, kind, id) + 1
  return true
}

// Hands back every corner spent on the tree.
export function forget(game) {
  let back = 0
  for (const node of NODE_LIST) for (let i = 0; i < perkLevel(game, 'corners', node.id); i++) back += Math.ceil(node.cost * node.growth ** i)
  if (!back) return false
  game.corners += back
  game.perks.corners = {}
  return true
}

// Corners for breaking the target at a level.
export const cornersFor = (level) =>
  level < CONFIG.cornersFrom ? 0 : CONFIG.cornerGrowth ** (level - CONFIG.cornersFrom) * (levelInfo(level).king ? 3 : 1)

// What you'd get for going back to square one right now.
export const pendingCorners = (game, s = stats(game)) => Math.floor(game.run.pending * s.corners + 1e-9)

// Cubes come from beating the Circle, then one more every five levels past it.
export const pendingCubes = (game) =>
  game.all.cubeBest <= FINAL_LEVEL ? 0 : 1 + Math.floor((game.all.cubeBest - FINAL_LEVEL - 1) / 5)

function begin(game) {
  game.run = freshRun()
  const s = stats(game)
  game.run.level = Math.min(s['start.level'], FINAL_LEVEL - 1)
  game.run.hp = levelInfo(game.run.level).hp
  if (s['start.dust']) game.run.dust = 10 * 20 ** s['start.dust']
  if (s['start.units']) for (const id of ['bonker', 'lug']) game.run.units[id] = s['start.units']
}

export function squareOne(game) {
  const gain = pendingCorners(game)
  if (!gain) return false
  game.corners += gain
  game.all.corners += gain
  game.all.resets++
  begin(game)
  return true
}

export function cubeUp(game) {
  const gain = pendingCubes(game)
  if (!gain) return false
  game.cubes += gain
  game.all.cubings++
  game.all.cubeBest = 0
  game.corners = 0
  game.perks.corners = {}
  begin(game)
  return true
}

function broken(game, s, events) {
  const { run, all } = game
  const { hp, target, king, name } = levelInfo(run.level)
  run.pile += hp * CONFIG.breakBonus * s.dust
  run.pending += cornersFor(run.level)
  all.broken++
  if (target.final) all.wins++
  events.push({ type: 'broken', level: run.level, name, king, final: Boolean(target.final) })
  run.level++
  all.best = Math.max(all.best, run.level)
  all.cubeBest = Math.max(all.cubeBest, run.level)
  run.hp = levelInfo(run.level).hp * (1 - Math.min(0.6, s.splash))
  run.wait = CONFIG.arrival
}

function earn(game, dust) {
  game.run.dust += dust
  game.run.earned += dust
  game.all.earned += dust
}

// Your own pokes skip the pile: that dust goes straight in your pocket.
export function poke(game, random = Math.random) {
  const { run, all } = game
  const events = []
  all.pokes++
  if (run.hyped <= 0) run.hype = Math.min(1, run.hype + CONFIG.hype.perPoke / CONFIG.hype.fill)
  if (run.wait > 0) return { damage: 0, crit: false, events }
  const s = stats(game)
  const crit = random() < s['crit.chance']
  if (crit) all.crits++
  const damage = s.poke * (crit ? s['crit.x'] : 1)
  const dealt = Math.min(damage, run.hp)
  earn(game, dealt * s.dust)
  run.hp -= dealt
  if (run.hp <= 0) broken(game, s, events)
  return { damage, crit, events }
}

export function startHype(game) {
  if (game.run.hype < 1 || stats(game)['hype.always']) return false
  game.run.hype = 0
  game.run.hyped = CONFIG.hype.length * stats(game)['hype.length']
  game.all.hypes++
  return true
}

export function catchShiny(game, random = Math.random) {
  const s = stats(game)
  let roll = random() * SHINIES.reduce((sum, x) => sum + x.odds, 0)
  const shiny = SHINIES.find((x) => (roll -= x.odds) < 0) ?? SHINIES[0]
  game.all.shinies++
  let amount = 0
  if (shiny.minutes) {
    amount = Math.max(20, Math.min(s.dps * s.dust, s.carry) * 60 * shiny.minutes) * s['shiny.x']
    earn(game, amount)
  }
  if (shiny.seconds) {
    game.run.buffs = game.run.buffs.filter((b) => b.id !== shiny.id)
    game.run.buffs.push({ id: shiny.id, left: shiny.seconds * s['shiny.x'] })
  }
  return { shiny, amount }
}

// Moves the game on. Damage carries over from one target to the next, so a long
// step gives nearly the same result as many short ones.
export function tick(game, seconds) {
  const { run, all } = game
  const events = []
  let left = seconds
  let guard = 500
  while (left > 1e-9 && guard-- > 0) {
    let step = left
    if (run.wait > 0) step = Math.min(step, run.wait)
    if (run.hyped > 0) step = Math.min(step, run.hyped)
    for (const buff of run.buffs) step = Math.min(step, Math.max(buff.left, 1e-6))
    const s = stats(game)
    const fighting = run.wait <= 0
    const kills = fighting && s.dps > 0 && s.dps * step >= run.hp
    if (kills) step = Math.max(run.hp / s.dps, 1e-9)

    if (fighting) {
      const dealt = kills ? run.hp : s.dps * step
      run.hp -= dealt
      run.pile += dealt * s.dust
    } else run.wait = Math.max(0, run.wait - step)
    const carried = Math.min(run.pile, s.carry * step)
    run.pile -= carried
    earn(game, carried)
    if (kills) broken(game, s, events)

    if (run.hyped > 0) run.hyped = Math.max(0, run.hyped - step)
    else if (run.hype < 1) run.hype = Math.min(1, run.hype + (step / CONFIG.hype.fill) * s['hype.fill'])
    for (const buff of run.buffs) buff.left -= step
    if (run.buffs.length) run.buffs = run.buffs.filter((b) => b.left > 1e-6)
    left -= step
  }
  run.time += seconds
  all.time += seconds
  automate(game)
  for (const a of ACHIEVEMENTS) {
    if (!game.achievements.includes(a.id) && achieved(game, a.when)) {
      game.achievements.push(a.id)
      events.push({ type: 'achievement', achievement: a })
    }
  }
  return events
}

// The value of one more of a unit for its price, used by the foreman.
export function bestBuy(game, s = stats(game)) {
  const { run } = game
  const stuck = run.pile > s.carry * 4 || s.carry < s.dps * s.dust * 0.8
  let best = null
  for (const unit of stuck ? HAULERS : FIGHTERS) {
    if (!game.met.includes(unit.id) && unitCost(game, unit, 1, s) > run.dust) continue
    const count = run.units[unit.id] ?? 0
    const toNext = nextMilestone(count) - count
    // Nearly at a doubling is worth stretching for.
    const value = s.each[unit.id] * (toNext <= 5 ? 1 + count / toNext / 4 : 1)
    const score = value / unitCost(game, unit, 1, s)
    if (!best || score > best.score) best = { unit, score }
  }
  return best?.unit
}

function automate(game) {
  const s = stats(game)
  if (s.buyer && game.auto.buyer) {
    const next = openUpgrades(game)[0]
    if (next && next.cost <= game.run.dust) buyUpgrade(game, next.id)
  }
  if (s.foreman && game.auto.foreman) {
    for (let i = 0; i < 20; i++) {
      const unit = bestBuy(game)
      if (!unit || !buyUnit(game, unit)) break
    }
  }
}

function achieved(game, when) {
  return Object.entries(when).every(([key, n]) => {
    if (key === 'level') return game.all.best >= n
    if (key === 'squad') return Object.values(game.run.units).reduce((a, b) => a + b, 0) >= n
    if (key === 'pile') return game.run.pile >= n
    if (UNIT[key]) return (game.run.units[key] ?? 0) >= n
    return game.all[key] >= n
  })
}

// Runs the time you were away in chunks, so the foreman gets to work too.
export function catchUp(game, seconds) {
  const away = Math.min(seconds, CONFIG.offlineHours * 3600)
  const before = { earned: game.all.earned, broken: game.all.broken }
  const chunk = Math.max(1, away / 1500)
  for (let t = 0; t < away; t += chunk) tick(game, Math.min(chunk, away - t))
  return { seconds: away, earned: game.all.earned - before.earned, broken: game.all.broken - before.broken }
}
