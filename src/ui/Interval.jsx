import { useEffect, useRef, useState } from 'react'
import { Musician } from '../art/Musician.jsx'
import { BAND, TWISTS, describe } from '../game/band.js'
import { CHAIRS, SKIP_CALLS, target } from '../game/engine.js'

export default function Interval({ game, onHire, onSkip, onPeek }) {
  const [choice, setChoice] = useState(null)
  const ref = useRef(null)
  useEffect(() => ref.current.focus(), [])
  const full = game.band.length === CHAIRS
  const twist = TWISTS[game.nextTwist]

  return (
    <section className="interval" ref={ref} tabIndex={-1} aria-label="Interval">
      <h2>{choice === null ? 'What a dance!' : 'Who goes home?'}</h2>
      <p className="next-up">
        Dance {game.dance + 1} needs <b>{target(game.dance + 1).toLocaleString()}</b> applause.
        {game.carry > 0 && ` You keep ${game.carry} spare ${game.carry === 1 ? 'call' : 'calls'}.`}
      </p>
      {twist && <p className="twist"><b>{twist.name}.</b> {twist.text}</p>}
      {choice === null ? (
        <>
          <h3>Hire one musician</h3>
          <div className="offers">
            {game.offers.map((offer, i) => (
              <button key={offer.id} className="offer" onClick={() => (full ? setChoice(i) : onHire(i))}>
                <Musician id={offer.id} plays={BAND[offer.id].plays} />
                <span className="offer-text">
                  <b>{BAND[offer.id].name}, {BAND[offer.id].plays}</b>
                  <span>{describe(offer)}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="buttons">
            <button className="button" onClick={onSkip}>Hire nobody, get {SKIP_CALLS} extra calls</button>
            <button className="button quiet" onClick={onPeek}>Look at the floor</button>
          </div>
        </>
      ) : (
        <>
          <h3>{BAND[game.offers[choice].id].name} needs a chair</h3>
          <div className="offers leaving">
            {game.band.map((m, chair) => (
              <button key={m.id} className="offer" onClick={() => onHire(choice, chair)}>
                <Musician id={m.id} plays={BAND[m.id].plays} />
                <span className="offer-text"><b>{BAND[m.id].name}, {BAND[m.id].plays}</b><span>{describe(m)}</span></span>
              </button>
            ))}
          </div>
          <div className="buttons"><button className="button" onClick={() => setChoice(null)}>Back</button></div>
        </>
      )}
    </section>
  )
}
