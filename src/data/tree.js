// The skill tree, bought with corners. You start in the middle and can buy
// anything next to something you own.
//
// It's made of chains. Each chain leaves an existing node and takes one step
// for each of its own nodes, in a direction from a number pad:
//
//      7 8 9        go: 4         walk left all the way
//      4   6        go: '4478'    or say each step
//      1 2 3        to: 'pew5'    join the last node to this one too
//
// Nodes are numbered along the chain: the third in `bonk` is `bonk3`. Saves use
// those names, so add new nodes to the end of a chain.
//
// A node is [name, effects, options]. Effects are as in upgrades.js, and the
// game writes the description of them itself. Options:
//   text       a joke
//   big        a named node: bigger, and costs double
//   key        a keystone: bigger still, costs four times as much, changes how
//              you play. `rule` says so in words
//   max, cost, growth   for nodes you can buy more than once
const x = (on, by) => ({ on, x: by })
const add = (on, by) => ({ on, add: by })
const nothing = (name, text) => [name, [add('nothing', 1)], { text }]

// Price of a node this many steps from the middle.
export const TREE_PRICE = { base: 0.7, growth: 2.6, big: 2, key: 4 }

export const TREE = [
  // ---- West: bonks ----
  { id: 'bonk', icon: 'bonker', from: 'start', go: 4, nodes: [
    ['Harder Head', [x('bonk', 1.25)], { text: 'It was already pretty hard.' }],
    ['Even Harder Head', [x('bonk', 1.25)], { text: 'Doctors are interested.' }],
    ['Run-Up', [x('bonk', 1.35)], { text: 'The trick is not to stop.' }],
    ['Bonk Degree', [x('bonk', 2.2)], { big: true, text: 'Three years of study. The exam was a wall.' }],
    ['Forehead Polish', [x('bonk', 1.35)], { text: 'Buffs right up.' }],
    ['Bonk, but Louder', [x('bonk', 1.4)] ],
    ['Concussion Protocol', [x('bonk', 1.4)], { text: 'The protocol is to go again.' }],
    ['Master of Bonks', [x('bonk', 2.6)], { big: true, text: 'The thesis was one word long.' }],
    ['Heads Only', [x('bonk', 25), x('pew', 0.2), x('boom', 0.2), x('zap', 0.2)], { key: true, rule: 'Bonks take over. Everyone else sulks.' }],
  ] },
  { id: 'bonkup', icon: 'driller', from: 'bonk7', go: 8, nodes: [
    ['Longer Drill Bit', [x('driller', 2)], { text: 'Goes all the way through. Sorry, Dave.' }],
    ['Second Opinion', [x('driller', 2.5)], { text: 'Also drilling.' }],
    ['Root Canal', [x('driller', 6)], { big: true, text: 'There are no roots. There is now a canal.' }],
  ] },
  { id: 'bonkdown', icon: 'bonker', from: 'bonk7', go: 2, nodes: [
    ['Old School', [x('bonker', 5)], { text: 'Bonkers were here first and won’t let you forget it.' }],
    ['Old Old School', [x('bonker', 10)], { text: 'Uphill both ways.' }],
    ['Bonk to the Future', [x('bonker', 100)], { big: true, text: 'They’ve seen how it ends. It ends in a bonk.' }],
  ] },

  // ---- East: pews ----
  { id: 'pew', icon: 'pewer', from: 'start', go: 6, nodes: [
    ['Pew', [x('pew', 1.25)] ],
    ['Pew, Pew', [x('pew', 1.25)], { text: 'The comma adds range.' }],
    ['Vowel Training', [x('pew', 1.35)], { text: 'Peeeeeew.' }],
    ['Pew Degree', [x('pew', 2.2)], { big: true, text: 'Mostly theory. Some of it was silent.' }],
    ['Trigger Finger', [x('pew', 1.35)], { text: 'It’s just a normal finger. We checked.' }],
    ['Pocket Lint Ammo', [x('pew', 1.4)], { text: 'Free, and itchy.' }],
    ['Sideways Hold', [x('pew', 1.4)], { text: 'Looks better. Hits better. Nobody knows why.' }],
    ['Doctor of Pew', [x('pew', 2.6)], { big: true, text: 'Say pew and stick out your tongue.' }],
    ['Bullet Hell', [x('pew', 6), x('speed', 2), x('haul', 0.1)], { key: true, rule: 'So many pews that nobody can get to the dust.' }],
  ] },
  { id: 'pewup', icon: 'mech', from: 'pew7', go: 8, nodes: [
    ['Leg Room', [x('mech', 2)], { text: 'The mech has knees now.' }],
    ['Turn Signals', [x('mech', 2.5)], { text: 'The courteous way to flatten a gnome.' }],
    ['Fifth Guy', [x('mech', 6)], { big: true, text: 'We never met the fourth.' }],
  ] },
  { id: 'pewdown', icon: 'lawyer', from: 'pew7', go: 2, nodes: [
    ['Billable Minutes', [x('lawyer', 2)], { text: 'There are now 90 in an hour.' }],
    ['Heavier Paper', [x('lawyer', 2.5)], { text: 'Embossed. With corners.' }],
    ['Suing Everyone', [x('lawyer', 6), x('dust', 1.25)], { big: true, text: 'Including you. It’s going well.' }],
  ] },

  // ---- South: booms ----
  { id: 'boom', icon: 'cannon', from: 'start', go: 2, nodes: [
    ['Small Boom', [x('boom', 1.25)], { text: 'More of a bumf.' }],
    ['Medium Boom', [x('boom', 1.25)] ],
    ['Shorter Fuse', [x('boom', 1.35)], { text: 'In every sense.' }],
    ['Boom Degree', [x('boom', 2.2)], { big: true, text: 'The building is gone, but the certificate survived.' }],
    ['Gunpowder Tea', [x('boom', 1.35)], { text: 'Not that kind. Oh no.' }],
    ['Large Boom', [x('boom', 1.4)] ],
    ['Boom with Fries', [x('boom', 1.4)], { text: 'Regular or large? Large.' }],
    ['Professor Boom', [x('boom', 2.6)], { big: true, text: 'Office hours: from over there.' }],
    ['Chain Reaction', [add('splash', 0.3), x('boom', 2), x('zap', 0.4)], { key: true, rule: 'The blast carries on, so the next target lands already damaged.' }],
  ] },
  { id: 'boomleft', icon: 'balloon', from: 'boom7', go: 4, nodes: [
    ['Helium', [x('balloon', 2)], { text: 'The pilot is now very hard to take seriously.' }],
    ['Bomb Doors', [x('balloon', 2.5)], { text: 'He’d been leaning out.' }],
    ['Blimp My Ride', [x('balloon', 6)], { big: true, text: 'We put a balloon in your balloon.' }],
  ] },
  { id: 'boomright', icon: 'duck', from: 'boom7', go: 6, nodes: [
    ['A Feather', [x('duck', 2)], { text: 'Where did this come from?' }],
    ['More Feathers', [x('duck', 3)], { text: 'Seriously, whose are these?' }],
    ['Duck Supremacy', [x('duck', 60), x('all', 0.3)], { key: true, rule: 'All hail. Everyone else holds the bread.' }],
  ] },

  // ---- North: zaps ----
  { id: 'zap', icon: 'laser', from: 'start', go: 8, nodes: [
    ['Carpet Socks', [x('zap', 1.25)], { text: 'Shuffle, shuffle, zap.' }],
    ['Fresh Batteries', [x('zap', 1.25)], { text: 'From the TV remote. Nobody say anything.' }],
    ['Fork, Meet Socket', [x('zap', 1.35)], { text: 'Don’t.' }],
    ['Zap Degree', [x('zap', 2.2)], { big: true, text: 'Graduated with honours and a tan.' }],
    ['Longer Extension Lead', [x('zap', 1.35)], { text: 'It’s plugged into itself.' }],
    ['Hair Standing Up', [x('zap', 1.4)], { text: 'They don’t have hair. That’s what’s worrying.' }],
    ['Angry Weather', [x('zap', 1.4)] ],
    ['Zap Laureate', [x('zap', 2.6)], { big: true, text: 'The medal is live. Don’t touch the medal.' }],
    ['Know-It-All', [x('weak', 3), x('resist', 0.1)], { key: true, rule: 'Everyone aims for the weak spot and forgets how to do anything else.' }],
  ] },
  { id: 'zapleft', icon: 'wizard', from: 'zap7', go: 4, nodes: [
    ['Bookmark', [x('wizard', 2)], { text: 'He’d been starting again each time.' }],
    ['Audiobook', [x('wizard', 2.5)], { text: 'Read by the wizard. He paid for it anyway.' }],
    ['Finished the Book', [x('wizard', 6)], { big: true, text: 'It was a cookbook. The fireballs are garlic now.' }],
  ] },
  { id: 'zapright', icon: 'satellite', from: 'zap7', go: 6, nodes: [
    ['Zoom', [x('satellite', 2)], { text: 'Enhance.' }],
    ['Enhance', [x('satellite', 2.5)], { text: 'Enhance.' }],
    ['Too Enhanced', [x('satellite', 6)], { big: true, text: 'We can see its feelings.' }],
  ] },

  // ---- South-west: carrying ----
  { id: 'haul', icon: 'lug', from: 'start', go: 1, nodes: [
    ['Deep Pockets', [x('haul', 1.6)], { max: 40, cost: 1, growth: 2.4, text: 'There’s a guy in there.' }],
    ['Lift with Your Legs', [x('haul', 1.5)], { text: 'They’ve got two each. Use both.' }],
    ['Dust Pan', [x('haul', 1.6)] ],
    ['The Matching Brush', [x('haul', 3)], { big: true, text: 'Together at last.' }],
    ['Trolley', [x('haul', 1.6)], { text: 'One wheel has its own plans.' }],
    ['Wheel Therapy', [x('haul', 1.8)], { text: 'It just wanted to be asked.' }],
    ['Dust Tycoon', [x('dust', 1.5)], { text: 'Now with a tiny monocle.' }],
    ['Dust Bunnies', [x('dust', 2)], { big: true, text: 'You leave dust for one night.' }],
    ['Dust Teleporter', [add('teleport', 1), x('dust', 0.6)], { key: true, rule: 'Dust skips the floor and goes straight to your pocket. Some gets lost. The Lugs are free to find themselves.' }],
  ] },
  { id: 'hauldown', icon: 'forklift', from: 'haul7', go: 2, nodes: [
    ['Phil’s Lucky Hat', [x('forklift', 3)], { text: 'It’s a hard hat. That is lucky.' }],
    ['Phil’s Other Forklift', [x('forklift', 6)], { text: 'For Sundays.' }],
  ] },
  { id: 'haulleft', icon: 'hole', from: 'haul7', go: 4, nodes: [
    ['Chew Toy', [x('hole', 3)], { text: 'It was a small moon.' }],
    ['The Floor Is Dust', [add('pile.power', 0.25), x('haul', 0.4)], { key: true, rule: 'Leave dust on the floor. The squad throws it, so a bigger pile means harder hits.' }],
  ] },

  // ---- North-west: poking ----
  { id: 'poke', icon: 'finger', from: 'start', go: 7, nodes: [
    ['Finger Push-Ups', [x('poke.dmg', 3), add('poke.share', 0.03)], { text: 'One. That’s enough.' }],
    ['Cracked Knuckle', [add('crit.chance', 0.05)], { text: 'Everyone in the room winced.' }],
    ['Gym Membership', [add('poke.share', 0.05)], { text: 'For the finger only. The rest of you waits in the car.' }],
    ['Finger Guns', [add('poke.share', 0.1), x('crit.x', 1.5)], { big: true, text: 'Legally two weapons.' }],
    ['Hand Cream', [add('poke.share', 0.05)] ],
    ['Pointed Remark', [add('crit.chance', 0.1)], { text: '“Nice bricks. Did you lay them yourself?”' }],
    ['Thumb War Veteran', [add('poke.share', 0.1)], { text: 'He doesn’t talk about it.' }],
    ['The Other Hand', [add('poke.share', 0.2)], { big: true, text: 'It’s been in your pocket the whole time.' }],
    ['Do It Yourself', [add('poke.share', 1.5), x('all', 0.35)], { key: true, rule: 'If you want something broken properly. Bring a spare finger.' }],
  ] },
  { id: 'pokeup', icon: 'finger', from: 'poke7', go: 8, nodes: [
    ['Loaded Knuckles', [x('crit.x', 1.5)] ],
    ['Every Time', [add('crit.chance', 1), x('crit.x', 0.5)], { key: true, rule: 'Every poke is critical. The word has lost all meaning.' }],
  ] },
  { id: 'pokeleft', icon: 'hut', from: 'poke7', go: 4, nodes: [
    ['Sitting on Hands', [x('all', 1.2)], { text: 'Very hard at first.' }],
    ['Hands Off', [x('all', 5), x('poke.all', 0)], { key: true, rule: 'Your pokes do nothing at all. The squad finally feels trusted.' }],
  ] },

  // ---- North-east: hype and shiny things ----
  { id: 'hype', icon: 'shiny', from: 'start', go: 9, nodes: [
    ['Clapping', [x('hype.fill', 1.25)] ],
    ['Clapping in Time', [x('hype.x', 1.25)], { text: 'Rare.' }],
    ['Shiny Bait', [x('shiny.rate', 1.3)], { text: 'It’s a smaller, shinier square.' }],
    ['Hype Squad', [x('hype.fill', 1.5), x('hype.x', 1.5)], { big: true, text: 'They don’t fight. They just believe.' }],
    ['Bigger Net', [x('shiny.x', 1.5)] ],
    ['Air Guitar', [x('hype.x', 1.4)], { text: 'It’s in tune.' }],
    ['Encore', [x('hype.length', 1.5)], { text: 'Nobody asked. They did it anyway.' }],
    ['Main Character Energy', [x('hype.x', 2)], { big: true, text: 'Suddenly there’s wind in their hair, from nowhere.' }],
    ['Permanently Hyped', [add('hype.always', 1)], { key: true, rule: 'HYPE never stops, at half strength. There’s no button any more, and no sleep.' }],
  ] },
  { id: 'hypeup', icon: 'shiny', from: 'hype7', go: 8, nodes: [
    ['Magpie Friend', [x('shiny.rate', 1.5)], { text: 'Works for buttons.' }],
    ['Gold Rush', [x('shiny.rate', 3), x('shiny.x', 2), x('dust', 0.6)], { key: true, rule: 'Gold squares everywhere. Ordinary dust now seems a bit beneath you.' }],
  ] },
  { id: 'hyperight', icon: 'shiny', from: 'hype7', go: 6, nodes: [
    ['Espresso', [x('speed', 1.25)], { text: 'The cup is bigger than they are.' }],
    ['Double Espresso', [x('speed', 1.6)], { big: true, text: 'They can hear colours. All three.' }],
  ] },

  // ---- South-east: running the place ----
  { id: 'staff', icon: 'hut', from: 'start', go: 3, nodes: [
    ['Grudge', [x('all', 1.4)], { max: 60, cost: 1, growth: 2.55, text: 'We remember what you did, brick.' }],
    ['Under the Mattress', [add('start.dust', 1)], { max: 8, cost: 2, growth: 2.5, text: 'Lumpy, but it adds up.' }],
    ['Old Friends', [add('start.units', 10)], { max: 5, cost: 3, growth: 2.5, text: 'They never really left. They were in the hut.' }],
    ['Foreman', [add('foreman', 1)], { big: true, cost: 8, text: 'Shouts at people until there are more of them. Has an off switch.' }],
    ['Haggling', [x('cost', 0.9)], { max: 8, cost: 6, growth: 2, text: 'Offer them half a sandwich.' }],
    ['Intern', [add('buyer', 1)], { big: true, cost: 25, text: 'Paid in exposure. To dust. Has an off switch.' }],
    ['Skip Intro', [add('start.level', 5)], { max: 6, cost: 20, growth: 3, text: 'We’ve all seen the brick. No corners for the ones you skip.' }],
    ['Cornering the Market', [x('corners', 1.2)], { max: 6, cost: 60, growth: 3, big: true, text: 'All of them. Every corner.' }],
    ['Hard Mode', [x('corners', 2.5), x('all', 0.2)], { key: true, rule: 'You did this to yourself.' }],
  ] },
  { id: 'staffdown', icon: 'hut', from: 'staff7', go: 2, nodes: [
    ['Spreadsheet', [x('cost', 0.8)], { text: 'Column B is just “more guys”.' }],
    ['Round Numbers', [add('milestone.x', 0.5), x('cost', 25)], { key: true, rule: 'Each milestone multiplies by more, but everyone wants a raise.' }],
  ] },
  { id: 'staffright', icon: 'hut', from: 'staff7', go: 6, nodes: [
    ['Dust Collector', [x('dust', 1.5)], { max: 20, cost: 30, growth: 3, text: 'It’s a hobby. It was a hobby.' }],
    ['Grudge Holder', [x('all', 1.6)], { max: 40, cost: 400, growth: 3.6, text: 'It comes with a nice handle.' }],
  ] },

  // ---- The ring road, which is a square ----
  { id: 'ring1', icon: 'finger', from: 'poke5', go: 6, to: 'zap5', nodes: [
    ['Static Finger', [add('poke.share', 0.04)] ],
    nothing('This Does Nothing', 'It says so on the label.'),
    ['Pointing at Things', [x('all', 1.2)], { text: 'Rude, but effective.' }],
    ['Warm Glow', [x('zap', 1.25)], { text: 'See a doctor.' }],
  ] },
  { id: 'ring2', icon: 'laser', from: 'zap5', go: 6, to: 'hype5', nodes: [
    ['Strobe Light', [x('zap', 1.25)], { text: 'Switched off, for safety.' }],
    ['Weekend', [x('speed', 1.15)], { text: 'They work faster knowing it’s coming. It isn’t.' }],
    nothing('This Also Does Nothing', 'Consistent.'),
    ['Jazz Hands', [x('hype.fill', 1.25)], { text: 'They don’t have hands. That’s the jazz.' }],
  ] },
  { id: 'ring3', icon: 'shiny', from: 'hype5', go: 2, to: 'pew5', nodes: [
    ['Party Popper', [x('hype.length', 1.2)] ],
    ['Team Song', [x('all', 1.2)], { text: 'It’s just “pew” to the tune of “bonk”.' }],
    nothing('A Third Nothing', 'Collecting them would be silly.'),
    ['Warning Shot', [x('pew', 1.25)], { text: 'Right in the face.' }],
  ] },
  { id: 'ring4', icon: 'pewer', from: 'pew5', go: 2, to: 'staff5', nodes: [
    ['Bulk Order', [x('pew', 1.25)] ],
    nothing('Nothing, Premium', 'Same nothing, nicer box.'),
    ['Team Building', [x('all', 1.2)], { text: 'They built another team. We have two now.' }],
    ['Suggestion Box', [x('cost', 0.92)], { text: 'It’s full of dust.' }],
  ] },
  { id: 'ring5', icon: 'hut', from: 'staff5', go: 4, to: 'boom5', nodes: [
    ['Hazard Pay', [x('cost', 0.92)], { text: 'It’s less pay. That’s the hazard.' }],
    ['Unsafe Storage', [x('boom', 1.25)] ],
    nothing('Certified Nothing', 'Phil laminated it.'),
    ['Loud Meeting', [x('all', 1.2)], { text: 'Could have been a boom.' }],
  ] },
  { id: 'ring6', icon: 'cannon', from: 'boom5', go: 4, to: 'haul5', nodes: [
    ['Blast Radius', [x('boom', 1.25)], { text: 'The hut has been moved. Twice.' }],
    ['Free Samples', [x('dust', 1.25)], { text: 'Of dust. Take one.' }],
    nothing('Nothing Left', 'There was some on the right as well.'),
    ['Crater Slide', [x('haul', 1.5)], { text: 'Wheee.' }],
  ] },
  { id: 'ring7', icon: 'lug', from: 'haul5', go: 8, to: 'bonk5', nodes: [
    ['Back Brace', [x('haul', 1.5)] ],
    nothing('Nothing to See Here', 'Move along the ring road.'),
    ['Bring a Friend', [x('all', 1.2)], { text: 'The friend is also hitting it.' }],
    ['Neck Exercises', [x('bonk', 1.25)], { text: 'First we need to find a neck.' }],
  ] },
  { id: 'ring8', icon: 'bonker', from: 'bonk5', go: 8, to: 'poke5', nodes: [
    ['Foam Hammer', [x('bonk', 1.25)], { text: 'Someone took the foam off.' }],
    ['Elbow Room', [x('speed', 1.15)], { text: 'Still no elbows.' }],
    nothing('The Eighth Nothing', 'Hang on. Why are there eight?'),
    ['High Five', [add('poke.share', 0.04)], { text: 'Down low. Too slow.' }],
  ] },
  { id: 'nihil', icon: 'dot', from: 'ring12', go: '77', nodes: [
    nothing('Suspicious Nothing', 'It’s humming.'),
    ['Much Ado', [add('nothing.x', 1)], { key: true, rule: 'Every Nothing you own now doubles all attacks. Who’s laughing now?' }],
  ] },
]
