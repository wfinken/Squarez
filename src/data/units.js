// The squad, in the order they turn up.
//
// type    bonk, pew, boom, zap (they attack) or haul (they carry dust)
// move    how they behave on screen: melee, shoot, lob, beam, bomb, orbit or carry
// dmg     damage per hit; haulers have `carry` instead, dust per trip
// rate    hits or trips a second
// cost    price of the first, and `growth` multiplies it each time
// art     two frames, 8 or more pixels a side: # is main, o is accent, . is empty
//         and _ is background (for holes, such as eyes)
export const UNITS = [
  {
    id: 'bonker', name: 'Bonker', type: 'bonk', move: 'melee',
    text: 'Runs at things. Uses its head, but not for thinking.',
    dmg: 1, rate: 0.6, cost: 10, growth: 1.16,
    art: [
      ['oooooo', '######', '#_##_#', '######', '######', '.#..#.'],
      ['oooooo', '######', '#_##_#', '######', '######', '#....#'],
    ],
  },
  {
    id: 'lug', name: 'Lug', type: 'haul', move: 'carry',
    text: 'Carries dust to the hut. Has asked what the dust is for. Nobody knew.',
    carry: 6, rate: 0.25, cost: 20, growth: 1.16,
    art: [
      ['######', '#_##_#', '######', 'oooooo', '######', '.#..#.'],
      ['######', '#_##_#', '######', 'oooooo', '######', '#....#'],
    ],
  },
  {
    id: 'pewer', name: 'Pewer', type: 'pew', move: 'shoot', shot: 'dot',
    text: 'Goes pew. The gun is silent. That is just them saying it.',
    dmg: 3, rate: 1.4, cost: 120, growth: 1.16,
    art: [
      ['######...', '#_##_#...', '######ooo', '######o..', '######...', '.#..#....'],
      ['######...', '#_##_#...', '######ooo', '######o..', '######...', '#....#...'],
    ],
  },
  {
    id: 'cannon', name: 'Human Cannonball', type: 'boom', move: 'lob', shot: 'guy',
    text: 'Fires one volunteer at a time. They walk back. They queue again.',
    dmg: 120, rate: 0.4, cost: 2500, growth: 1.16,
    art: [
      ['........ooo', '......oo###', '....oo####.', '..oo####...', '.o####.....', '.#####.....', '##oo##.....', '##oo##.....', '.####......'],
      ['...........', '.......ooo.', '.....oo###.', '...oo####..', '.oo####....', '.#####.....', '##oo##.....', '##oo##.....', '.####......'],
    ],
  },
  {
    id: 'driller', name: 'Driller', type: 'bonk', move: 'melee',
    text: 'Qualified dentist. Lost the licence. Kept the drill.',
    dmg: 460, rate: 3, cost: 170e3, growth: 1.16,
    art: [
      ['.oooo......', '######.....', '#_##_#oo...', '######oo##.', '######oo###', '######oo##.', '.#..#.oo...'],
      ['.oooo......', '######.....', '#_##_#oo...', '######oo###', '######oo##.', '######oo###', '#....#oo...'],
    ],
  },
  {
    id: 'forklift', name: 'Forklift Phil', type: 'haul', move: 'carry',
    text: 'Forklift certified. Will show you the certificate.',
    carry: 17e3, rate: 0.35, cost: 530e3, growth: 1.16,
    art: [
      ['.#####....', '.#...#....', '.#oo.#.#..', '.#oo.#.#..', '########..', '########..', '######.###', '.##.##....'],
      ['.#####....', '.#...#....', '.#oo.#.#..', '.#oo.#.#..', '########..', '######.###', '########..', '.##.##....'],
    ],
  },
  {
    id: 'balloon', name: 'Bomb Balloon', type: 'boom', move: 'bomb', shot: 'bomb',
    text: 'Drops bombs from a height. Afraid of heights, so it drops them quickly.',
    dmg: 240e3, rate: 0.6, cost: 58e6, growth: 1.16,
    art: [
      ['..ooooo..', '.ooooooo.', 'oo#ooo#oo', 'ooooooooo', '.ooooooo.', '..ooooo..', '..#...#..', '..#####..', '..#_#_#..', '..#####..'],
      ['..ooooo..', '.ooooooo.', 'oo#ooo#oo', 'ooooooooo', '.ooooooo.', '..ooooo..', '..#...#..', '..#####..', '..#####..', '..#_#_#..'],
    ],
  },
  {
    id: 'laser', name: 'Laser Lady', type: 'zap', move: 'beam',
    text: 'Bought it for the cat. The cat is out of control.',
    dmg: 6.1e6, rate: 5, cost: 46e9, growth: 1.16,
    art: [
      ['..##......', '######....', '#_oooooooo', '######....', '.####.....', '######....', '.#..#.....'],
      ['..##......', '######....', '#oooooooo.', '######....', '.####.....', '######....', '.#..#.....'],
    ],
  },
  {
    id: 'wizard', name: 'Wizard', type: 'zap', move: 'beam',
    text: 'Read one book. Skipped the safety chapter.',
    dmg: 14e9, rate: 0.7, cost: 63e12, growth: 1.16,
    art: [
      ['....o.....', '...ooo....', '..ooooo.o.', '.ooooooo#.', '..#_#_#.#.', '..#####.#.', '.########.', '.######.#.', '.######.#.'],
      ['....o...o.', '...ooo..#.', '..ooooo.#.', '.ooooooo#.', '..#_#_#.#.', '..#######.', '.######.#.', '.######...', '.######...'],
    ],
  },
  {
    id: 'hole', name: 'Tame Black Hole', type: 'haul', move: 'carry',
    text: 'House trained. Mostly. Do not ask about the house.',
    carry: 1.2e12, rate: 0.5, cost: 5.3e15, growth: 1.16,
    art: [
      ['..#####..', '.#ooooo#.', '#oo___oo#', '#o_____o#', '#o_____o#', '#oo___oo#', '.#ooooo#.', '..#####..'],
      ['..ooooo..', '.o#####o.', 'o##___##o', 'o#_____#o', 'o#_____#o', 'o##___##o', '.o#####o.', '..ooooo..'],
    ],
  },
  {
    id: 'mech', name: 'Three Guys in a Mech', type: 'pew', move: 'shoot', shot: 'rocket',
    text: 'One steers, one shoots, one is just there for the snacks.',
    dmg: 16e12, rate: 2.2, cost: 1.7e18, growth: 1.16,
    art: [
      ['...######....', '...#_##_#....', '.oo######oo..', '.o########oo#', '.o#o#oo#o#o##', '.o########oo.', '...######....', '...##..##....', '...##..##....', '..ooo..ooo...'],
      ['.............', '...######....', '.oo#_##_#oo..', '.o########oo#', '.o#o#oo#o#o##', '.o########oo.', '...######....', '...##..##....', '...##..##....', '..ooo..ooo...'],
    ],
  },
  {
    id: 'satellite', name: 'Spite Satellite', type: 'zap', move: 'orbit',
    text: 'Could have been a weather satellite. Chose this.',
    dmg: 19e15, rate: 0.35, cost: 1.2e21, growth: 1.16,
    art: [
      ['ooo...ooo', 'o#o###o#o', 'ooo#_#ooo', 'o#o###o#o', 'ooo.#.ooo', '....o....'],
      ['ooo...ooo', 'o#o###o#o', 'ooo#_#ooo', 'o#o###o#o', 'ooo.o.ooo', '....#....'],
    ],
  },
  {
    id: 'lawyer', name: 'Lawyer', type: 'pew', move: 'shoot', shot: 'paper',
    text: 'Attacks with paperwork. Bills you for the pew.',
    dmg: 160e15, rate: 2, cost: 150e21, growth: 1.16,
    art: [
      ['######...', '#oo#oo#..', '######...', '##oo##...', '##oo##.##', '######o##', '.#..#..##'],
      ['######...', '#oo#oo#..', '######.##', '##oo##o##', '##oo##.##', '######...', '.#..#....'],
    ],
  },
  {
    id: 'duck', name: 'Duck', type: 'boom', move: 'lob', shot: 'egg',
    text: 'Nobody hired the duck. Nobody is going to say anything.',
    dmg: 7.2e18, rate: 0.4, cost: 2.4e24, growth: 1.16,
    art: [
      ['....###..', '....#_#oo', '....###..', '#...###..', '########.', '########.', '.######..', '...o.o...'],
      ['.........', '....###..', '....#_#oo', '#...###..', '########.', '########.', '.######..', '...o.o...'],
    ],
  },
]
