// What the caller shouts. Any line will do, as long as it isn't the last one.
const LINES = {
  start: ['Find your spots, the floor is wide!', 'Fill those corners, side by side!', 'Tune that string and stomp that floor!'],
  place: [
    'Hold that corner, tap your feet!', 'Save me a spot by the lemonade!', 'Stand up straight and mind the hay!',
    'Three more corners, come on down!', 'Shuffle over, make some room!', 'Tip your hat to the one you know!',
    'Chin up, elbows in!', 'Somebody fetch that dancer a friend!',
  ],
  square: [
    'Circle left and wave goodbye!', 'Swing your partner, off you go!', 'Four by four and out the door!',
    'Bow to your corner, thank the band!', 'Round and round and off to the punch!',
  ],
  big: ['Now that is a square you could park a tractor in!', 'Corner to corner, wall to wall!', 'They heard that one in the next county!'],
  many: ['Two for one! Hang on to your hats!', 'Squares on squares! Somebody call the fire marshal!', 'The rafters are shaking!'],
  streak: ['Do not stop now, the fiddle is smoking!', 'Again! Again! Again!', 'Hot feet! Keep it going!'],
  swap: ['Do-si-do and trade your spot!', 'Back to back and there you are!'],
  late: ['Last few calls, make them count!', 'The band is packing up, hurry now!'],
}

export function callFor(events, state, last) {
  const danced = events.find((e) => e.type === 'squares')
  let kind = events[0]?.type ?? 'start'
  if (danced) {
    if (danced.squares.length > 1) kind = 'many'
    else if (danced.squares[0].width >= 5) kind = 'big'
    else kind = state.streak > 1 ? 'streak' : 'square'
  } else if (state.phase === 'dance' && state.calls <= 3 && kind === 'place') kind = 'late'
  const lines = LINES[kind].filter((line) => line !== last)
  return lines[Math.floor(Math.random() * lines.length)]
}
