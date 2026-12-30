// The big dials. Change a number, then run `npm run balance` to see the damage.
export const CONFIG = {
  // Health of the first target. Each target in targets.js sets how fast it grows.
  baseHp: 12,
  // Seconds between one target breaking and the next one landing.
  arrival: 0.6,
  // Breaking a target drops this many times its health as bonus dust.
  breakBonus: 0.25,

  // Owning this many of a unit doubles that unit. After the last, every 50.
  milestones: [10, 25, 50, 75, 100, 150, 200],

  // Attack type against a target that is weak to it, or resists it.
  weak: 2,
  resist: 0.5,

  // HYPE fills up on its own, and faster when you poke things.
  hype: { fill: 50, perPoke: 0.4, length: 10 },

  // Corners start dropping here. Levels count from 0.
  cornersFrom: 9,
  cornerGrowth: 1.28,
  // A gold square drifts past every so often. Seconds, at least and at most.
  shiny: { min: 70, max: 160, stay: 11 },

  // Hours of progress the squad will make while you're away.
  offlineHours: 12,

  // Each achievement adds this much damage.
  achievementBoost: 0.02,

  // Starting value of every number that upgrades can change.
  stats: {
    'poke.dmg': 1, // damage each time you poke
    'poke.all': 1, // applies to both of these
    'poke.share': 0, // plus this many seconds of squad damage
    'crit.chance': 0.05,
    'crit.x': 5,
    haul: 1, // applies to everyone who carries dust
    'haul.free': 0.5, // dust a second that carries itself
    dust: 1, // dust per point of damage
    speed: 1, // applies to every unit's attack or carrying rate
    cost: 1, // applies to unit prices
    'hype.x': 3,
    'hype.length': 1,
    'hype.fill': 1,
    'shiny.x': 1,
    'shiny.rate': 1,
    corners: 1,
    'start.level': 0,
    'start.dust': 0,
    'start.units': 0, // free Bonkers and Lugs
    weak: 1, // applies to the bonus for using the right attack
    resist: 1, // and to the damage of the wrong one
    'milestone.x': 2, // what each milestone multiplies a unit by
    splash: 0, // share of the next target's health that breaking one takes off
    'pile.power': 0, // extra damage for each power of ten in the pile
    teleport: 0, // 1 sends dust straight to your pocket
    'hype.always': 0, // 1 keeps HYPE on at half strength
    nothing: 0, // Nothings owned
    'nothing.x': 1, // what each Nothing multiplies damage by
    foreman: 0, // 1 lets the foreman hire units for you
    buyer: 0, // 1 lets the intern buy upgrades for you
  },
}
