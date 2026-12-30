// The musicians you can hire. The rules for each one live in engine.js.
export const BAND = {
  goose: { name: 'Goose', plays: 'fiddle', text: 'Tilted squares earn double points.' },
  goat: { name: 'Goat', plays: 'banjo', text: 'The smallest squares earn 60 more points.' },
  bear: { name: 'Bear', plays: 'double bass', text: 'A square five or more spots wide adds 3 cheer.' },
  raccoon: { name: 'Raccoon', plays: 'washboard', text: 'Streaks add 2 cheer a call, not 1.' },
  pig: { name: 'Pig', plays: 'jug', text: 'Each square earns 3 points for every dancer on the floor.' },
  rooster: { name: 'Rooster', plays: 'spoons', text: 'Squares of {outfit} add 3 cheer.' },
  cat: { name: 'Cat', plays: 'accordion', text: 'Every square danced makes later squares worth 3 more points.' },
  frog: { name: 'Frog', plays: 'harmonica', text: 'The last five calls of a dance earn double.' },
  cow: { name: 'Cow', plays: 'cowbell', text: 'The first squares of each dance earn triple.' },
  horse: { name: 'Horse', plays: 'tuba', text: 'Everything earns half as much again.' },
  rabbit: { name: 'Rabbit', plays: 'drum', text: 'You get 3 more calls every dance.' },
  fox: { name: 'Fox', plays: 'mandolin', text: 'One more dancer waits in line.' },
  mouse: { name: 'Mouse', plays: 'triangle', text: 'Three matching corners will do, with anyone on the fourth. Half points.' },
  owl: { name: 'Owl', plays: 'musical saw', text: 'The dancer who finishes a square stays on the floor.' },
  sheep: { name: 'Sheep', plays: 'piano', text: 'Dancers standing inside a square add 25 points each.' },
  dog: { name: 'Dog', plays: 'whistle', text: 'Each extra square in the same call adds 3 cheer, not 1.' },
}

export const TWISTS = {
  hay: { name: 'Hay delivery', text: 'Five hay bales are taking up spots on the floor.' },
  cow: { name: 'Loose cow', text: 'A cow is on the floor, and she moves after every call.' },
  judge: { name: 'Fussy judge', text: 'The two smallest sizes of square earn nothing.' },
  shy: { name: 'Shy crowd', text: 'One fewer dancer waits in line.' },
  early: { name: 'Early night', text: 'You get 3 fewer calls.' },
}

export const OUTFITS = ['blue dots', 'red checks', 'yellow stripes', 'purple diamonds', 'the Mayor']
export const MAYOR = 4

export const describe = (m) => {
  const text = BAND[m.id].text.replace('{outfit}', OUTFITS[m.outfit] ?? '')
  return m.grown ? `${text} Now ${m.grown * 3}.` : text
}
