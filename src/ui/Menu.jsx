import { Dancer } from '../art/Dancer.jsx'
import { Musician } from '../art/Musician.jsx'
import { BAND } from '../game/band.js'

const STAGE = ['goat', 'goose', 'bear', 'pig', 'raccoon']

export default function Menu({ today, daily, free, onPlay, onOpen }) {
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <main className="menu">
      <div className="playbill">
        <p className="playbill-top">One night only, every night</p>
        <h1><span>Squarez</span></h1>
        <p className="tagline">Four corners make a dance</p>
        <div className="buttons stack">
          <button className="button primary large" onClick={() => onPlay('daily')}>
            <span>Tonight’s hoedown</span>
            <small>{daily ? `Carry on from dance ${daily.dance}` : today ? `Your best: ${today.total.toLocaleString()}` : `${date}, the same for everyone`}</small>
          </button>
          <button className="button large" onClick={() => onPlay('free')}>
            <span>Any old night</span>
            <small>{free ? `Carry on from dance ${free.dance}` : 'A fresh start, as often as you like'}</small>
          </button>
        </div>
        <nav className="links">
          <button onClick={() => onOpen('how')}>How to play</button>
          <button onClick={() => onOpen('records')}>Records</button>
          <button onClick={() => onOpen('settings')}>Settings</button>
        </nav>
      </div>
      <div className="menu-stage" aria-hidden="true">
        <div className="menu-band">{STAGE.map((id) => <Musician key={id} id={id} plays={BAND[id].plays} />)}</div>
        <div className="menu-dancers">{[0, 1, 2, 3, 4].map((o) => <Dancer key={o} outfit={o} happy={o % 2 === 0} />)}</div>
      </div>
    </main>
  )
}
