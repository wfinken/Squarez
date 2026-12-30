import { useEffect, useState } from 'react'
import { NEWS } from '../data/chatter.js'
import { meets } from '../game/engine.js'

function nextLine(game, last) {
  const lines = NEWS.filter(({ text, needs = {} }) => {
    const { max = Infinity, resets = 0, cubings = 0, ...rest } = needs
    return text !== last && game.run.level < max && game.all.resets >= resets && game.all.cubings >= cubings && meets(game, rest)
  })
  return lines[Math.floor(Math.random() * lines.length)].text
}

export default function Ticker({ gameRef }) {
  const [line, setLine] = useState('A brick has arrived. It has not explained itself.')
  useEffect(() => {
    const timer = setInterval(() => setLine((last) => nextLine(gameRef.current, last)), 9000)
    return () => clearInterval(timer)
  }, [gameRef])
  return <p className="ticker" key={line}>{line}</p>
}
