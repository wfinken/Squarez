import assert from 'node:assert/strict'
import test from 'node:test'
import { ACHIEVEMENTS } from '../src/data/achievements.js'
import { NEWS, SHOUTS } from '../src/data/chatter.js'
import { CONFIG } from '../src/data/config.js'
import { PALETTES } from '../src/data/palettes.js'
import { CUBE_PERKS, SHINIES } from '../src/data/perks.js'
import { TARGETS } from '../src/data/targets.js'
import { UNITS } from '../src/data/units.js'
import { UPGRADES } from '../src/data/upgrades.js'
import {
  FINAL_LEVEL, UNIT, buyPerk, buyUnit, buyUpgrade, catchShiny, catchUp, cubeUp, forget, levelInfo, milestones, newGame,
  nextMilestone, pendingCorners, pendingCubes, poke, reachable, squareOne, startHype, stats, tick, unitCost,
} from '../src/game/engine.js'
import { duration, format } from '../src/game/format.js'
import { SIZE, drawTarget, parseArt } from '../src/game/sprites.js'
import { NODES, NODE_LIST, describe } from '../src/game/tree.js'

const rich = (units = {}) => {
  const game = newGame()
  game.run.dust = 1e9
  Object.assign(game.run.units, units)
  return game
}
const close = (a, b, slack = 0.001) => assert.ok(Math.abs(a - b) <= Math.abs(b) * slack, `${a} should be close to ${b}`)

test('every effect in the data changes a number that exists', () => {
  const known = new Set([...Object.keys(CONFIG.stats), 'all', 'bonk', 'pew', 'boom', 'zap', ...UNITS.map((u) => u.id)])
  for (const item of [...UPGRADES, ...CUBE_PERKS, ...NODE_LIST, ...SHINIES]) {
    for (const { on, x, add, per } of item.effects ?? []) {
      assert.ok(known.has(on), `${item.id} changes ${on}`)
      assert.ok(Number.isFinite(x ?? add), `${item.id} needs a number`)
      assert.ok(!per || UNIT[per], `${item.id} counts ${per}`)
    }
  }
})

test('ids are unique and requirements can be met', () => {
  for (const list of [UNITS, UPGRADES, CUBE_PERKS, ACHIEVEMENTS, PALETTES, TARGETS, SHINIES]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length)
  }
  for (const u of UPGRADES) for (const key of Object.keys(u.needs)) assert.ok(key === 'level' || UNIT[key], `${u.id} needs ${key}`)
  for (const n of NEWS) for (const key of Object.keys(n.needs ?? {})) assert.ok(['level', 'max', 'resets', 'cubings'].includes(key) || UNIT[key], n.text)
  for (const p of PALETTES) assert.ok(p.needs <= ACHIEVEMENTS.length)
  for (const u of UNITS) assert.ok(SHOUTS[u.id].length, u.id)
})

test('the ticker always has something to say', () => {
  assert.ok(NEWS.filter((n) => !n.needs).length > 3)
})

test('drawings are the right shape', () => {
  for (const unit of UNITS) {
    const [a, b] = unit.art.map(parseArt)
    assert.deepEqual([a.w, a.h], [b.w, b.h], unit.id)
  }
  for (const target of TARGETS) {
    const { pixels } = drawTarget(target)
    assert.ok(pixels.filter((c) => c === 1 || c === 2).length > SIZE * 10, target.id)
    assert.deepEqual(drawTarget(target).pixels, pixels)
  }
})

test('the skill tree is one connected square with nothing on top of anything', () => {
  assert.ok(NODE_LIST.length > 120)
  const places = new Set(Object.values(NODES).map((n) => `${n.x},${n.y}`))
  assert.equal(places.size, NODE_LIST.length + 1)
  for (const n of NODE_LIST) {
    assert.ok(n.depth > 0, `${n.id} is connected`)
    for (const id of n.links) assert.equal(Math.max(Math.abs(n.x - NODES[id].x), Math.abs(n.y - NODES[id].y)), 1, `${n.id} touches ${id}`)
    for (const line of describe(n.effects)) assert.ok(!/undefined|NaN/.test(line), `${n.id}: ${line}`)
    if (n.kind === 'key') assert.ok(n.rule, `${n.id} explains itself`)
  }
})

test('skills are bought outwards from the middle, and refunded in full', () => {
  const game = newGame()
  game.corners = 1000
  assert.ok(!reachable(game, 'bonk2'))
  assert.ok(!buyPerk(game, 'corners', 'bonk2'))
  assert.ok(buyPerk(game, 'corners', 'bonk1'))
  assert.ok(buyPerk(game, 'corners', 'bonk2'))
  assert.ok(!buyPerk(game, 'corners', 'bonk2'), 'only once')
  for (let i = 0; i < 4; i++) assert.ok(buyPerk(game, 'corners', 'staff1'))
  assert.ok(game.corners < 1000)
  assert.ok(forget(game))
  assert.equal(game.corners, 1000)
  assert.ok(!forget(game))
})

test('keystones do what they say', () => {
  const having = (id, units = { bonker: 10, pewer: 10, lug: 5 }) => {
    const game = rich(units)
    game.perks.corners[id] = 1
    return game
  }
  const plain = stats(rich({ bonker: 10, pewer: 10, lug: 5 }))
  assert.equal(stats(having('pokeleft2')).poke, 0)
  close(stats(having('pokeleft2')).dps, plain.dps * 5)
  assert.equal(stats(having('pokeup2'))['crit.chance'], 1.05)
  assert.ok(!startHype(Object.assign(having('hype9'), {})))
  close(stats(having('hype9')).speed, 2)

  const quick = having('haul9')
  tick(quick, 5)
  assert.equal(quick.run.pile, 0)
  assert.ok(Number.isFinite(quick.run.dust))

  const pile = having('haulleft2')
  pile.run.pile = 999
  close(stats(pile).dps, plain.dps * 1.75)

  const nothing = having('nihil2')
  nothing.perks.corners.ring12 = 1
  nothing.perks.corners.nihil1 = 1
  close(stats(nothing).dps, plain.dps * 4)

  const splash = having('boom9')
  poke(splash)
  splash.run.hp = 0.001
  poke(splash)
  close(splash.run.hp, levelInfo(1).hp * 0.7)
})

test('targets get tougher, and the Circle is last', () => {
  assert.equal(levelInfo(0).name, 'Brick')
  assert.equal(levelInfo(4).name, 'King Brick')
  assert.equal(levelInfo(FINAL_LEVEL).target.final, true)
  assert.equal(levelInfo(FINAL_LEVEL + 1).lap, 1)
  for (let i = 5; i < FINAL_LEVEL; i += 5) assert.ok(levelInfo(i).hp > levelInfo(i - 5).hp)
  assert.ok(levelInfo(FINAL_LEVEL).hp > levelInfo(FINAL_LEVEL - 1).hp)
})

test('poking pays straight away and breaks things', () => {
  const game = newGame()
  const result = poke(game, () => 0.9)
  assert.equal(result.damage, 1)
  assert.equal(game.run.dust, 1)
  assert.ok(poke(game, () => 0).crit)
  while (game.run.level === 0) poke(game, () => 0.9)
  assert.equal(game.run.level, 1)
  assert.ok(game.run.wait > 0)
  assert.equal(poke(game).damage, 0, 'nothing to hit while the next one lands')
})

test('the squad fills the pile, and only carriers empty it quickly', () => {
  const alone = rich({ bonker: 40 })
  const helped = rich({ bonker: 40, lug: 40 })
  tick(alone, 30)
  tick(helped, 30)
  assert.ok(alone.run.pile > alone.run.earned)
  assert.ok(helped.run.earned > alone.run.earned * 3)
})

test('buying ten costs the same as buying one ten times', () => {
  const game = rich()
  const all = unitCost(game, UNIT.bonker, 10)
  let sum = 0
  for (let i = 0; i < 10; i++) {
    sum += unitCost(game, UNIT.bonker, 1)
    assert.ok(buyUnit(game, UNIT.bonker))
  }
  close(sum, all)
  assert.equal(milestones(10), 1)
  assert.equal(nextMilestone(10), 25)
  assert.equal(nextMilestone(200), 250)
})

test('you can’t spend what you don’t have', () => {
  const game = newGame()
  assert.ok(!buyUnit(game, UNIT.duck))
  assert.ok(!buyUpgrade(game, UPGRADES[0].id))
  assert.ok(!squareOne(game))
  assert.ok(!cubeUp(game))
  assert.ok(!startHype(game))
})

test('one long step matches many short ones', () => {
  const units = { bonker: 30, pewer: 20, lug: 20 }
  const slow = rich(units)
  const fast = rich(units)
  tick(slow, 60)
  for (let i = 0; i < 600; i++) tick(fast, 0.1)
  assert.equal(slow.run.level, fast.run.level)
  close(slow.run.earned, fast.run.earned, 0.02)
})

test('square one keeps corners, cubing keeps cubes', () => {
  const game = rich({ bonker: 10 })
  game.run.pending = 12
  assert.equal(pendingCorners(game), 12)
  assert.ok(squareOne(game))
  assert.equal(game.corners, 12)
  assert.equal(game.run.dust, 0)
  assert.deepEqual(game.run.units, {})
  game.all.cubeBest = FINAL_LEVEL + 1
  assert.equal(pendingCubes(game), 1)
  assert.ok(cubeUp(game))
  assert.equal(game.corners, 0)
  assert.ok(buyPerk(game, 'cubes', 'depth'))
  assert.equal(stats(game).poke >= 10, true)
})

test('time away counts, up to a limit', () => {
  const game = rich({ bonker: 5, lug: 5 })
  const away = catchUp(game, 1e9)
  assert.equal(away.seconds, CONFIG.offlineHours * 3600)
  assert.ok(away.earned > 0)
})

test('every gold square works', () => {
  const total = SHINIES.reduce((n, s) => n + s.odds, 0)
  let from = 0
  for (const s of SHINIES) {
    assert.equal(catchShiny(newGame(), () => (from + 0.1) / total).shiny.id, s.id)
    from += s.odds
  }
})

test('numbers read well', () => {
  assert.deepEqual([0, 1.5, 9.99, 999, 1000, 12345, 999999, 1e6, 2.5e33].map(format), ['0', '1.5', '10.0', '999', '1.00K', '12.3K', '1.00M', '1.00M', '2.50Dc'])
  assert.equal(format(1e40), '1.00e40')
  assert.equal(duration(3700), '1h 1m')
})
