import { useMemo, useState } from 'react'
import { Dancer, Hay, LooseCow } from '../art/Dancer.jsx'
import { MAYOR, OUTFITS } from '../game/band.js'
import { N, canPlace, canSwap } from '../game/engine.js'

const col = (cell) => cell % N
const row = (cell) => Math.floor(cell / N)
const place = (cell) => ({ '--x': col(cell), '--y': row(cell) })
const corners = (square) => square.cells.map((c) => `${col(c) + 0.5},${row(c) + 0.5}`).join(' ')
const middle = (square) => ({
  '--cx': `${((square.cells.reduce((s, c) => s + col(c), 0) / 4 + 0.5) / N) * 100}%`,
  '--cy': `${((square.cells.reduce((s, c) => s + row(c), 0) / 4 + 0.5) / N) * 100}%`,
})

const nameOf = (spot) => {
  if (!spot) return 'empty'
  if (spot.thing) return spot.thing === 'hay' ? 'hay bale' : 'loose cow'
  return OUTFITS[spot.outfit]
}

// One finished square: a rope round the corners, with the dancers circling.
function Ring({ square, dancers }) {
  return (
    <div className="ring-wrap" style={middle(square)}>
      <svg viewBox={`0 0 ${N} ${N}`}><polygon className="rope bright" points={corners(square)} /></svg>
      <div className="ring">
        {square.cells.map((cell) => (
          <div key={cell} className="spot" style={place(cell)}>
            <div className="upright"><Dancer outfit={dancers[cell].outfit} happy /></div>
          </div>
        ))}
      </div>
      <strong className="points">{square.points}</strong>
    </div>
  )
}

export default function Floor({ game, floorRef, ghost, hover, setHover, swapping, from, marks, shown, dances, onAct, onPress, lastCell }) {
  const [cursor, setCursor] = useState(24)
  const rope = useMemo(() => shown?.squares ?? [], [shown])

  const onKeyDown = (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!step) return
    e.preventDefault()
    const cell = Number(e.target.dataset.cell)
    const x = Math.min(N - 1, Math.max(0, col(cell) + step[0]))
    const y = Math.min(N - 1, Math.max(0, row(cell) + step[1]))
    floorRef.current.querySelector(`[data-cell="${y * N + x}"]`).focus()
  }

  const active = hover ?? cursor
  const ghostHere = hover !== null && !swapping && ghost && !game.floor[hover]

  return (
    <div className="floor-frame">
      <div
        ref={floorRef}
        className={`floor${swapping ? ' swapping' : ''}`}
        role="group"
        aria-label={`Dance floor, ${N} by ${N}`}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHover(null)}
      >
        {game.floor.map((spot, cell) => {
          const allowed = swapping
            ? from === null ? spot?.outfit !== undefined : from === cell || canSwap(game, from, cell)
            : canPlace(game, 0, cell)
          return (
            <button
              key={cell}
              data-cell={cell}
              className={`cell${(col(cell) + row(cell)) % 2 ? ' odd' : ''}${from === cell ? ' chosen' : ''}`}
              tabIndex={cell === active ? 0 : -1}
              aria-disabled={!allowed}
              aria-label={`Row ${row(cell) + 1}, column ${col(cell) + 1}, ${nameOf(spot)}${marks.has(cell) ? ', finishes a square' : ''}`}
              onPointerDown={(e) => onPress(e, cell)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(cell)}
              onFocus={(e) => {
                setCursor(cell)
                if (e.target.matches(':focus-visible')) setHover(cell)
              }}
              onClick={() => onAct(cell)}
            >
              {marks.has(cell) && !(ghostHere && hover === cell) && (
                <svg className="mark" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
              )}
              {spot && (
                <span key={spot.id ?? spot.thing} className={`stand${cell === lastCell ? ' landed' : ''}`} style={{ '--d': (cell * 5) % 7 }}>
                  {spot.thing === 'hay' ? <Hay /> : spot.thing ? <LooseCow /> : <Dancer outfit={spot.outfit} />}
                </span>
              )}
              {ghostHere && hover === cell && <span className="ghost"><Dancer outfit={ghost.outfit} happy={Boolean(shown)} /></span>}
            </button>
          )
        })}
        <div className="above" aria-hidden="true">
          <svg viewBox={`0 0 ${N} ${N}`}>
            {rope.map((square) => (
              <polygon key={square.cells.join()} className={`rope outfit-${square.outfit === MAYOR ? 0 : square.outfit}`} points={corners(square)} />
            ))}
          </svg>
          {dances.map(({ key, event }) => (
            <div key={key} className="dance">
              {event.squares.map((square) => <Ring key={square.cells.join()} square={square} dancers={event.dancers} />)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
