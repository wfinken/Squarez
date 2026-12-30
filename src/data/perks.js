// The Cube Shop: things that survive even cubing. The skill tree that corners
// buy is in tree.js.
//
// cost, growth   price of the first level, and what each level multiplies it by
// max            most levels you can buy; leave out for no limit
// effects        as in upgrades.js, applied once per level
export const CUBE_PERKS = [
  { id: 'depth', name: 'Depth', text: 'The squad discovers a third dimension. All attacks gain 10 times a level.', cost: 1, growth: 2, effects: [{ on: 'all', x: 10 }] },
  { id: 'volume', name: 'Volume', text: 'Bags have insides now. Everyone carries 10 times more a level.', cost: 1, growth: 2, effects: [{ on: 'haul', x: 10 }] },
  { id: 'staff', name: 'Permanent Staff', text: 'The Foreman and the Intern stay for good.', cost: 1, growth: 1, max: 1, effects: [{ on: 'foreman', add: 1 }, { on: 'buyer', add: 1 }] },
  { id: 'eight', name: 'Eight Corners', text: 'Cubes have more of them. Earn twice as many corners a level.', cost: 2, growth: 3, effects: [{ on: 'corners', x: 2 }] },
  { id: 'fold', name: 'Fold Space', text: 'Start 10 targets further along a level.', cost: 2, growth: 3, max: 4, effects: [{ on: 'start.level', add: 10 }] },
  { id: 'time', name: 'The Fourth One', text: 'It’s time. Everyone attacks twice as fast a level.', cost: 3, growth: 4, max: 5, effects: [{ on: 'speed', x: 2 }] },
]

// Rewards for poking a gold square. `odds` are relative to each other.
export const SHINIES = [
  { id: 'dust', name: 'Dust Down the Sofa', text: 'Two minutes of dust', odds: 5, minutes: 2 },
  { id: 'rage', name: 'Everybody Mad', text: 'Attacks ×5', odds: 4, seconds: 25, effects: [{ on: 'all', x: 5 }] },
  { id: 'legs', name: 'Extra Legs', text: 'Carrying ×10', odds: 2, seconds: 30, effects: [{ on: 'haul', x: 10 }] },
  { id: 'finger', name: 'Finger of Doom', text: 'Pokes ×20', odds: 2, seconds: 15, effects: [{ on: 'poke.dmg', x: 20 }, { on: 'poke.share', x: 20 }] },
  { id: 'nothing', name: 'Nothing', text: 'It was just a square', odds: 1 },
]
