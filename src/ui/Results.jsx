import { useEffect, useRef, useState } from 'react'
import { Dancer } from '../art/Dancer.jsx'
import { dancesCleared } from '../game/storage.js'
import { shareText } from '../game/share.js'

export default function Results({ game, best, onAgain, onEncore, onMenu }) {
  const ref = useRef(null)
  const [copied, setCopied] = useState('')
  useEffect(() => ref.current.focus(), [])
  const won = game.phase === 'won'
  const danced = dancesCleared(game)

  const share = async () => {
    const text = shareText(game)
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setCopied('Copied')
      }
    } catch (error) {
      if (error.name !== 'AbortError') setCopied('Couldn’t copy')
    }
  }

  return (
    <section className="interval results" ref={ref} tabIndex={-1} aria-label="Results">
      <div className="results-dancers">{[0, 1, 2, 3].map((o) => <Dancer key={o} outfit={o} happy={won} />)}</div>
      <h2>{won ? 'They danced till dawn!' : 'Goodnight, folks'}</h2>
      <p className="next-up">
        {won
          ? 'You cleared all nine dances, and the crowd wants an encore.'
          : game.reason === 'full'
            ? `The floor filled up in dance ${game.dance}.`
            : `The calls ran out in dance ${game.dance}, ${(game.target - game.applause).toLocaleString()} applause short.`}
      </p>
      <dl className="tally">
        <div className="tally-main"><dt>{game.total > 0 && game.total >= best ? 'Applause, your best yet' : 'Applause'}</dt><dd>{game.total.toLocaleString()}</dd></div>
        <div><dt>Dances</dt><dd>{danced}</dd></div>
        <div><dt>Squares</dt><dd>{game.stats.squares}</dd></div>
        <div><dt>Best call</dt><dd>{game.stats.bestCall.toLocaleString()}</dd></div>
      </dl>
      <div className="buttons">
        {won && <button className="button primary" onClick={onEncore}>Play the encore</button>}
        <button className={`button${won ? '' : ' primary'}`} onClick={onAgain}>{game.mode === 'daily' ? 'Try tonight again' : 'New night'}</button>
        <button className="button" onClick={share}>{copied || 'Share'}</button>
        <button className="button quiet" onClick={onMenu}>Menu</button>
      </div>
      <span className="sr-only" role="status">{copied}</span>
    </section>
  )
}
