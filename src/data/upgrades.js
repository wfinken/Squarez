// Bought once with dust, and lost when you go back to square one.
//
// Effects are lists of { on, x } to multiply or { on, add } to add.
//   on     a stat from config.js, 'poke.dmg', a unit ('pewer'), an attack type
//          ('pew'), 'all' for every attacker, or 'haul' for every carrier
//   per    makes `x` grow by that much for each one of that unit you own
// needs    { unit: count } or { level }; hidden until then
const boost = (unit, list) =>
  list.map(([name, text, at, cost, x = 2], i) => ({ id: `${unit}${i + 1}`, name, text, cost, needs: { [unit]: at }, effects: [{ on: unit, x }] }))

export const UPGRADES = [
  // Poking
  { id: 'poke1', name: 'Pointier Finger', text: 'Sharpened, but in a safe way.', cost: 30, needs: {}, effects: [{ on: 'poke.dmg', x: 2 }] },
  { id: 'poke2', name: 'Second Finger', text: 'Where was this one before?', cost: 260, needs: { level: 2 }, effects: [{ on: 'poke.dmg', x: 3 }] },
  { id: 'poke3', name: 'Stick', text: 'A good one.', cost: 5400, needs: { level: 5 }, effects: [{ on: 'poke.dmg', x: 4 }, { on: 'crit.chance', add: 0.05 }] },
  { id: 'poke4', name: 'Leading by Example', text: 'The squad hits harder through you. It’s complicated.', cost: 120e3, needs: { level: 8 }, effects: [{ on: 'poke.share', add: 0.05 }] },
  { id: 'poke5', name: 'Bigger Stick', text: 'Same stick, closer.', cost: 94e6, needs: { level: 14 }, effects: [{ on: 'poke.share', add: 0.05 }] },
  { id: 'poke6', name: 'Mean Look', text: 'Critical pokes hit twice as hard. It’s all in the eyebrows.', cost: 270e9, needs: { level: 20 }, effects: [{ on: 'crit.x', x: 2 }] },
  { id: 'poke7', name: 'Stick on a Stick', text: 'Science stopped here.', cost: 32e15, needs: { level: 28 }, effects: [{ on: 'poke.share', add: 0.1 }] },

  // One unit at a time
  ...boost('bonker', [
    ['Helmets', 'For the target’s safety.', 5, 150],
    ['Running Start', 'They had been walking.', 15, 2500],
    ['Metal Plate', 'In the head. It sets off the hut alarm.', 30, 90e3, 3],
    ['Hat on the Helmet', 'Morale is up. Balance is down.', 60, 20e6, 5],
    ['No Thoughts', 'Peak performance.', 100, 9e9, 10],
  ]),
  ...boost('lug', [
    ['Bags', 'They had been using their mouths.', 5, 300],
    ['Two Bags', 'One for each arm. Next year, arms.', 15, 5000],
    ['Bigger Hut Door', 'So much shouting could have been avoided.', 30, 150e3, 3],
    ['Company Bicycle', 'There is one. They share.', 60, 40e6, 6],
  ]),
  ...boost('pewer', [
    ['Louder Pew', 'It isn’t the gun. They’re shouting.', 5, 1200],
    ['Pew Pew', 'Twice the pew at only eight times the price.', 15, 25e3],
    ['Actual Bullets', 'We checked. They hadn’t been using any.', 30, 1e6, 3],
    ['Aiming', 'Controversial, but the numbers are good.', 60, 300e6, 5],
    ['Pew-dle', 'A small dog that also goes pew.', 100, 150e9, 10],
  ]),
  ...boost('cannon', [
    ['Bigger Volunteers', 'They answered the advert.', 5, 25e3],
    ['Volunteers with Hats', 'Pointy ones.', 15, 670e3],
    ['Loyalty Card', 'Every tenth launch is free.', 30, 33e6, 3],
    ['Two per Cannon', 'They had better be friends.', 60, 10e9, 5],
  ]),
  ...boost('driller', [
    ['Mint Flavour', 'Force of habit.', 5, 1.7e6],
    ['Open Wide', 'The wall opened wide.', 15, 39e6],
    ['Drill Sergeant', 'A sergeant, made of drills.', 30, 2.3e9, 3],
    ['You Should Floss', 'The target felt that one.', 60, 700e9, 5],
  ]),
  ...boost('forklift', [
    ['Beeping', 'Makes it 100% more forklift.', 5, 5.3e6],
    ['Second Fork', 'It’s now a cutlery lift.', 15, 130e6],
    ['Laminated Certificate', 'Phil cried a bit.', 30, 8e9, 4],
    ['Forklift Lifting a Forklift', 'Phil has gone too far.', 60, 2.7e12, 6],
  ]),
  ...boost('balloon', [
    ['More Bomb, Less Balloon', 'Lands more often than we’d like.', 5, 610e6],
    ['Looking Down', 'Big step for the pilot. Not that big. Careful.', 15, 15e9],
    ['Party Balloons', 'The clown one is the worst.', 30, 920e9, 3],
    ['Hot Air', 'Supplied by management.', 60, 310e12, 5],
  ]),
  ...boost('laser', [
    ['Sunglasses', 'She already had some. These are for the laser.', 5, 460e9],
    ['Second Cat', 'She put the cat in charge of the laser.', 15, 12e12],
    ['Disco Ball', 'Hits everything. Including Phil.', 30, 690e12, 3],
    ['Laser Eye Surgery', 'She misread the leaflet and is now thrilled.', 60, 230e15, 5],
  ]),
  ...boost('wizard', [
    ['A Second Book', 'It’s about horses.', 5, 630e12],
    ['Longer Beard', 'It’s load-bearing.', 15, 17e15],
    ['Fireball', 'He yells “fireball” and throws a rock.', 30, 1.1e18, 3],
    ['Horse Magic', 'The second book pays off.', 60, 340e18, 5],
  ]),
  ...boost('hole', [
    ['Bigger Leash', 'The old one is inside.', 5, 53e15],
    ['Treats', 'It likes Tuesdays. The day.', 15, 1.4e18],
    ['Obedience School', 'There used to be an obedience school.', 30, 94e18, 4],
    ['It Has a Name', 'It’s Kevin.', 60, 24e21, 6],
  ]),
  ...boost('mech', [
    ['Snack Drawer', 'The third guy finally contributes.', 5, 17e18],
    ['Cup Holders', 'Nine of them.', 15, 430e18],
    ['Four Guys', 'Nobody can breathe but it’s worth it.', 30, 28e21, 3],
    ['Mech for the Mech', 'Smaller guys are inside that one.', 60, 8.5e24, 5],
  ]),
  ...boost('satellite', [
    ['More Spite', 'From a renewable source.', 5, 12e21],
    ['Weather Mode', 'Forecast: laser.', 15, 300e21],
    ['Geostationary Grudge', 'Hovers over one specific guy’s house.', 30, 20e24, 3],
  ]),
  ...boost('lawyer', [
    ['Fine Print', 'It’s an extremely small font, thrown very hard.', 5, 1.5e24],
    ['Objection!', 'Objection sustained. Objection thrown.', 15, 37e24],
    ['Class Action', 'The whole class came.', 30, 2.5e27, 3],
  ]),
  ...boost('duck', [
    ['Bread', 'We think it asked for bread.', 5, 24e24, 3],
    ['Quack', 'Everyone heard it. Nobody discussed it.', 15, 620e24, 4],
    ['Two Ducks in a Trench Coat', 'It was always two ducks.', 30, 34e27, 5],
  ]),

  // Friendships
  { id: 'duo1', name: 'Covering Fire', text: 'Pewers hit 4% harder for each Bonker in the way.', cost: 60e3, needs: { bonker: 20, pewer: 10 }, effects: [{ on: 'pewer', per: 'bonker', x: 0.04 }] },
  { id: 'duo2', name: 'Return to Sender', text: 'Lugs carry the volunteers back. Cannons gain 4% for each Lug.', cost: 3.3e6, needs: { lug: 20, cannon: 10 }, effects: [{ on: 'cannon', per: 'lug', x: 0.04 }] },
  { id: 'duo3', name: 'Dental Plan', text: 'Bonkers gain 15% for each Driller. They need the work done.', cost: 77e6, needs: { bonker: 40, driller: 10 }, effects: [{ on: 'bonker', per: 'driller', x: 0.15 }] },
  { id: 'duo4', name: 'Air Phil', text: 'Phil lifts the bombs. Balloons gain 4% for each Forklift.', cost: 31e9, needs: { balloon: 10, forklift: 20 }, effects: [{ on: 'balloon', per: 'forklift', x: 0.04 }] },
  { id: 'duo5', name: 'Enchanted Laser', text: 'It does the same thing, in cursive. Laser Ladies gain 5% for each Wizard.', cost: 11e15, needs: { laser: 20, wizard: 10 }, effects: [{ on: 'laser', per: 'wizard', x: 0.05 }] },
  { id: 'duo6', name: 'Orbit Kevin', text: 'Satellites gain 5% for each Tame Black Hole. Physics has left the chat.', cost: 180e21, needs: { satellite: 5, hole: 20 }, effects: [{ on: 'satellite', per: 'hole', x: 0.05 }] },
  { id: 'duo7', name: 'Mech Insurance', text: 'It covers ducks. Mechs gain 6% for each Lawyer.', cost: 25e24, needs: { mech: 20, lawyer: 10 }, effects: [{ on: 'mech', per: 'lawyer', x: 0.06 }] },
  { id: 'duo8', name: 'Duck Tape', text: 'Holds the whole squad together. Everyone gains 1% for each Duck.', cost: 170e24, needs: { duck: 10 }, effects: [{ on: 'all', per: 'duck', x: 0.01 }] },

  // Everybody
  { id: 'team1', name: 'Team Lunch', text: 'It’s dust. Everyone attacks 20% faster to avoid it.', cost: 15e3, needs: { level: 6 }, effects: [{ on: 'speed', x: 1.2 }] },
  { id: 'team2', name: 'Motivational Poster', text: 'It says HIT. All attacks gain 50%.', cost: 1e6, needs: { level: 10 }, effects: [{ on: 'all', x: 1.5 }] },
  { id: 'team3', name: 'Finer Dust', text: 'Same dust, better marketing. Worth 50% more.', cost: 30e6, needs: { level: 13 }, effects: [{ on: 'dust', x: 1.5 }] },
  { id: 'team4', name: 'Know Your Enemy', text: 'We wrote “it’s a wall” on a whiteboard. Weak spots hurt 50% more.', cost: 4.8e9, needs: { level: 17 }, effects: [{ on: 'weak', x: 1.5 }] },
  { id: 'team5', name: 'Coffee', text: 'All of it. Everyone attacks 50% faster.', cost: 4.8e12, needs: { level: 22 }, effects: [{ on: 'speed', x: 1.5 }] },
  { id: 'team6', name: 'Artisanal Dust', text: 'Hand broken in small batches. Worth twice as much.', cost: 1.7e15, needs: { level: 26 }, effects: [{ on: 'dust', x: 2 }] },
  { id: 'team7', name: 'Exclamation Mark', text: 'The poster now says HIT! All attacks double.', cost: 2.5e18, needs: { level: 31 }, effects: [{ on: 'all', x: 2 }] },
  { id: 'team8', name: 'Conveyor Belt', text: 'We could have done this first. Everyone carries triple.', cost: 180e18, needs: { level: 34 }, effects: [{ on: 'haul', x: 3 }] },
  { id: 'team9', name: 'Lore', text: 'Now they know why. It’s a circle. All attacks triple.', cost: 180e21, needs: { level: 40 }, effects: [{ on: 'all', x: 3 }] },
  { id: 'hype1', name: 'Foam Hand', text: 'HYPE lasts 50% longer.', cost: 3.2e6, needs: { level: 11 }, effects: [{ on: 'hype.length', x: 1.5 }] },
  { id: 'hype2', name: 'Airhorn', text: 'HYPE hits twice as hard. So do the neighbours.', cost: 85e12, needs: { level: 24 }, effects: [{ on: 'hype.x', x: 2 }] },
]
