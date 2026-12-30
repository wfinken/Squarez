// Lays out src/data/tree.js: works out where nodes go, what they touch, how far
// they are from the middle, and so what they cost.
import { TREE, TREE_PRICE } from '../data/tree.js'
import { UNITS } from '../data/units.js'

const STEP = { 7: [-1, -1], 8: [0, -1], 9: [1, -1], 4: [-1, 0], 6: [1, 0], 1: [-1, 1], 2: [0, 1], 3: [1, 1] }

function lay() {
  const nodes = { start: { id: 'start', name: 'Square One', x: 0, y: 0, links: [], effects: [], kind: 'start', icon: 'hut', text: 'You are here. You are always here.' } }
  const link = (a, b) => {
    if (!nodes[a] || !nodes[b]) throw new Error(`Skill tree: can’t join ${a} to ${b}`)
    nodes[a].links.push(b)
    nodes[b].links.push(a)
  }
  for (const chain of TREE) {
    let last = nodes[chain.from]
    if (!last) throw new Error(`Skill tree: ${chain.id} starts from ${chain.from}, which isn’t there yet`)
    chain.nodes.forEach(([name, effects, options = {}], i) => {
      const path = String(chain.go)
      const [dx, dy] = STEP[path[Math.min(i, path.length - 1)]]
      const node = {
        max: 1, growth: 1, text: '', ...options, id: `${chain.id}${i + 1}`, name, effects, icon: chain.icon,
        kind: options.key ? 'key' : options.big ? 'big' : 'small', x: last.x + dx, y: last.y + dy, links: [],
      }
      nodes[node.id] = node
      link(last.id, node.id)
      last = node
    })
  }
  // Rings close once every arm is there.
  for (const chain of TREE) if (chain.to) link(`${chain.id}${chain.nodes.length}`, chain.to)

  nodes.start.depth = 0
  const queue = ['start']
  while (queue.length) {
    const node = nodes[queue.shift()]
    for (const id of node.links) {
      if (nodes[id].depth !== undefined) continue
      nodes[id].depth = node.depth + 1
      queue.push(id)
    }
  }
  for (const node of Object.values(nodes)) {
    node.cost ??= Math.max(1, Math.round(TREE_PRICE.base * TREE_PRICE.growth ** node.depth * (TREE_PRICE[node.kind] ?? 1)))
  }
  return nodes
}

export const NODES = lay()
export const NODE_LIST = Object.values(NODES).filter((n) => n.id !== 'start')

// What effects do, in words, so descriptions can't disagree with the numbers.
const LABELS = {
  all: 'All attacks', bonk: 'Bonk attacks', pew: 'Pew attacks', boom: 'Boom attacks', zap: 'Zap attacks',
  haul: 'Carrying', dust: 'Dust value', speed: 'Attack and carrying speed', cost: 'Squad prices', corners: 'Corners earned',
  'poke.dmg': 'Basic poke damage', 'poke.all': 'Pokes', 'crit.x': 'Critical poke damage', weak: 'Weak spot bonus', resist: 'Resisted attacks',
  'hype.x': 'HYPE strength', 'hype.fill': 'HYPE charging', 'hype.length': 'HYPE length', 'shiny.rate': 'Gold square visits', 'shiny.x': 'Gold square rewards',
  ...Object.fromEntries(UNITS.map((u) => [u.id, u.name])),
}
const percent = (n) => `${Number((n * 100).toFixed(1))}%`
const ADDS = {
  'poke.share': (n) => `Pokes add ${percent(n)} of a second’s squad damage`,
  'crit.chance': (n) => (n >= 1 ? 'Every poke is critical' : `Critical poke chance +${percent(n)}`),
  'start.dust': () => 'Start with 20 times more dust',
  'start.units': (n) => `Start with ${n} Bonkers and ${n} Lugs`,
  'start.level': (n) => `Start ${n} targets further along`,
  foreman: () => 'Hires squad members for you',
  buyer: () => 'Buys upgrades for you',
  splash: (n) => `Each target lands with ${percent(n)} of its health gone`,
  'pile.power': (n) => `All attacks +${percent(n)} for every extra zero in the pile`,
  teleport: () => 'Dust needs no carrying',
  'hype.always': () => 'HYPE is always on, at half strength',
  'milestone.x': (n) => `Milestones multiply by ${n} more`,
  nothing: () => 'Does nothing',
  'nothing.x': (n) => `All attacks ×${1 + n} for each Nothing`,
}
export function describe(effects) {
  return effects.map(({ on, x, add }) => {
    if (add !== undefined) return ADDS[on](add)
    if (x === 0) return `${LABELS[on]} do nothing`
    if (x >= 2) return `${LABELS[on]} ×${x}`
    return `${LABELS[on]} ${x > 1 ? '+' : '−'}${percent(Math.abs(x - 1))}`
  })
}
