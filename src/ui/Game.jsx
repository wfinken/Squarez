import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Dancer } from '../art/Dancer.jsx'
import { Caller, Musician } from '../art/Musician.jsx'
import { play } from '../game/audio.js'
import { BAND, MAYOR, OUTFITS, TWISTS, describe } from '../game/band.js'
import { CHAIRS, DANCES, N, canSwap, encore, hire, place, preview, previewSwap, skip, swap } from '../game/engine.js'
import { callFor } from '../game/patter.js'
import Floor from './Floor.jsx'
import Interval from './Interval.jsx'
import Results from './Results.jsx'

const DANCE_MS = 1500
const CURTAIN_MS = 1500

const cheerText = (cheer) => (Number.isInteger(cheer) ? cheer : cheer.toFixed(1))

export default function Game({ game, setGame, best, marksOn, paused, onAgain, onMenu, onOpen }) {
  const [selected, setSelected] = useState(0)
  const [hover, setHover] = useState(null)
  const [swapping, setSwapping] = useState(false)
  const [from, setFrom] = useState(null)
  const [dances, setDances] = useState([])
  const [last, setLast] = useState({ cell: null, event: null })
  const [curtain, setCurtain] = useState(game.phase !== 'dance')
  const [peek, setPeek] = useState(false)
  const [call, setCall] = useState(() => callFor([], game))
  const [member, setMember] = useState(null)
  const floorRef = useRef(null)
  const drag = useRef(null)
  const timers = useRef(new Set())
  const danceKey = useRef(0)

  useEffect(() => {
    const running = timers.current
    return () => running.forEach(clearTimeout)
  }, [])
  const later = (ms, run) => {
    const id = setTimeout(() => {
      timers.current.delete(id)
      run()
    }, ms)
    timers.current.add(id)
  }

  const index = Math.min(selected, game.line.length - 1)
  const dancing = game.phase === 'dance'

  const marks = useMemo(() => {
    const found = new Set()
    if (!marksOn || !dancing) return found
    for (let cell = 0; cell < N * N; cell++) {
      if (swapping ? from !== null && previewSwap(game, from, cell) : preview(game, index, cell)) found.add(cell)
    }
    return found
  }, [game, index, swapping, from, marksOn, dancing])

  const shown = useMemo(() => {
    if (hover === null) return null
    return swapping ? from !== null ? previewSwap(game, from, hover) : null : preview(game, index, hover)
  }, [game, index, hover, swapping, from])

  const finish = ({ state, events }, cell) => {
    if (!events.length) return
    setGame(state)
    const danced = events.find((e) => e.type === 'squares')
    play(danced ? 'squares' : events[0].type, { squares: danced?.squares.length, streak: state.streak })
    if (danced) {
      const key = danceKey.current++
      setDances((all) => [...all, { key, event: danced }])
      later(DANCE_MS, () => setDances((all) => all.filter((d) => d.key !== key)))
    }
    setLast({ cell, event: danced ?? null })
    setCall((line) => callFor(events, state, line))
    setHover(null)
    if (state.phase !== 'dance') {
      setSwapping(false)
      setFrom(null)
      later(700, () => play(state.phase === 'over' ? 'over' : 'cleared'))
      later(CURTAIN_MS, () => setCurtain(true))
    }
  }

  const act = (cell) => {
    if (!dancing) return
    if (!swapping) finish(place(game, index, cell), cell)
    else if (from === null) {
      if (game.floor[cell]?.outfit !== undefined) setFrom(cell)
    } else if (from === cell) setFrom(null)
    else if (canSwap(game, from, cell)) {
      finish(swap(game, from, cell), cell)
      setSwapping(false)
      setFrom(null)
    }
  }

  const choose = (i) => {
    setSwapping(false)
    setFrom(null)
    setSelected(i)
  }
  const toggleSwap = useCallback(() => {
    if (!dancing || !game.swaps) return
    setFrom(null)
    setSwapping((on) => !on)
  }, [dancing, game.swaps])

  // Dragging works from the line onto the floor, or across the floor to aim.
  // A plain tap on one spot arrives as an ordinary click instead.
  const latest = useRef(null)
  useEffect(() => {
    latest.current = { act, choose, toggleSwap, line: game.line, paused }
  })
  useEffect(() => {
    const cellAt = (e) => {
      const box = floorRef.current.getBoundingClientRect()
      const x = Math.floor(((e.clientX - box.left) / box.width) * N)
      const y = Math.floor(((e.clientY - box.top) / box.height) * N)
      return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : null
    }
    const move = (e) => {
      if (drag.current) setHover(cellAt(e))
    }
    const up = (e) => {
      if (!drag.current) return
      const { start } = drag.current
      drag.current = null
      const cell = cellAt(e)
      if (cell !== null && cell !== start) latest.current.act(cell)
      if (e.pointerType !== 'mouse') setHover(null)
    }
    const cancel = () => {
      drag.current = null
      setHover(null)
    }
    const key = (e) => {
      const { line, paused: stopped } = latest.current
      if (stopped || e.ctrlKey || e.metaKey || e.altKey) return
      if (/^[1-4]$/.test(e.key) && line[e.key - 1]) latest.current.choose(e.key - 1)
      else if (e.key.toLowerCase() === 'd') latest.current.toggleSwap()
      else if (e.key === 'Escape') latest.current.choose(0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
    }
  }, [])

  // Once the curtain lifts, the keyboard goes back to the floor.
  useEffect(() => {
    if (dancing) floorRef.current.querySelector('[tabindex="0"]').focus({ preventScroll: true })
  }, [game.dance, dancing])

  const press = (e, start) => {
    if (e.button) return
    // Touch holds on to the first element pressed; let go so the floor can follow.
    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId)
    drag.current = { start }
    if (start !== null) setHover(start)
  }

  const begin = (state) => {
    setGame(state)
    setCurtain(false)
    setPeek(false)
    setMember(null)
    setLast({ cell: null, event: null })
    setCall((line) => callFor([], state, line))
    play('hire')
  }

  const result = shown ?? (hover === null || !dancing ? last.event : null)
  let hint = game.line[index]?.outfit === MAYOR ? 'The Mayor matches anyone' : 'Pick a spot'
  if (swapping) hint = from === null ? 'Pick a dancer to move' : 'Now pick who they trade with'
  if (!dancing) hint = game.phase === 'over' ? 'The night is over' : 'Target reached!'

  const progress = Math.min(1, game.applause / game.target)
  const twist = TWISTS[game.twist]
  const covered = curtain && !dancing && !peek

  return (
    <main className="game">
      <header className="bar" inert={covered}>
        <button className="logo" onClick={onMenu} aria-label="Squarez, back to the menu">Squarez</button>
        <nav className="links">
          <button onClick={() => onOpen('how')}>How to play</button>
          <button onClick={() => onOpen('settings')}>Settings</button>
        </nav>
      </header>

      <aside className="score" inert={covered}>
        <div className="score-paper">
          <p className="dance-number">{game.dance > DANCES ? `Encore ${game.dance - DANCES}` : `Dance ${game.dance} of ${DANCES}`}</p>
          <div className="applause">
            <strong key={game.applause}>{game.applause.toLocaleString()}</strong>
            <span>of {game.target.toLocaleString()} applause</span>
          </div>
          <div className="meter" role="progressbar" aria-label="Applause" aria-valuemin={0} aria-valuemax={game.target} aria-valuenow={Math.min(game.applause, game.target)}>
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <p className={`calls${game.calls <= 3 ? ' low' : ''}`}><strong>{game.calls}</strong> {game.calls === 1 ? 'call' : 'calls'} left</p>
          {twist && <p className="twist"><b>{twist.name}.</b> <span>{twist.text}</span></p>}
        </div>
        <div className="caller-box">
          <p className="speech" key={call}>{call}</p>
          <Caller />
        </div>
      </aside>

      <div className="centre" inert={covered}>
        <Floor
          game={game}
          floorRef={floorRef}
          ghost={dancing ? game.line[index] : null}
          hover={hover}
          setHover={setHover}
          swapping={swapping}
          from={from}
          marks={marks}
          shown={shown}
          dances={dances}
          lastCell={last.cell}
          onAct={act}
          onPress={press}
        />
        <p className={`sum${shown ? ' preview' : result ? ' scored' : ''}`}>
          {result ? (
            <>
              <span>{result.squares.length === 1 ? '1 square' : `${result.squares.length} squares`}</span>
              <span>{result.points.toLocaleString()} points × {cheerText(result.cheer)} cheer</span>
              <strong>{result.total.toLocaleString()}</strong>
            </>
          ) : <span>{hint}</span>}
        </p>
        <div className="line" role="group" aria-label="Dancers waiting in line">
          {game.line.map((dancer, i) => (
            <button
              key={dancer.id}
              className="waiting"
              aria-pressed={!swapping && i === index}
              aria-label={`Dancer ${i + 1}: ${OUTFITS[dancer.outfit]}`}
              onPointerDown={(e) => {
                choose(i)
                press(e, null)
              }}
              onClick={() => {
                choose(i)
                play('select')
              }}
            >
              <Dancer outfit={dancer.outfit} />
            </button>
          ))}
          <button className="dosido" aria-pressed={swapping} disabled={!dancing || !game.swaps} onClick={toggleSwap}>
            <svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 20C10 4 34 2 40 14M42 12C38 28 14 30 8 18" /><path d="m44 4-3 12-11-4M4 28 7 16l11 4" /></svg>
            <span>Do-si-do</span>
          </button>
        </div>
      </div>

      <aside className="band" inert={covered} aria-label="The band">
        {Array.from({ length: CHAIRS }, (_, i) => {
          const m = game.band[i]
          if (!m) return <div key={i} className="chair empty"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 18h20M12 18v18M28 18v18M12 28h16" /></svg><span>Empty chair</span></div>
          return (
            <button key={i} className="chair" aria-expanded={member === i} onClick={() => setMember(member === i ? null : i)}>
              <Musician id={m.id} plays={BAND[m.id].plays} />
              <span className="chair-text"><b>{BAND[m.id].name}, {BAND[m.id].plays}</b><span>{describe(m)}</span></span>
            </button>
          )
        })}
        {game.band[member] && (
          <p className="chair-note"><b>{BAND[game.band[member].id].name}, {BAND[game.band[member].id].plays}.</b> {describe(game.band[member])}</p>
        )}
      </aside>

      {curtain && !dancing && (peek ? (
        <button className="button primary back" onClick={() => setPeek(false)}>Back to the band</button>
      ) : (
        <div className="curtain">
          {game.phase === 'interval' ? (
            <Interval game={game} onHire={(offer, chair) => begin(hire(game, offer, chair))} onSkip={() => begin(skip(game))} onPeek={() => setPeek(true)} />
          ) : (
            <Results game={game} best={best} onAgain={onAgain} onMenu={onMenu} onEncore={() => begin(encore(game))} />
          )}
        </div>
      ))}

      <p className="sr-only" role="status">
        {last.event ? `${last.event.squares.length} ${last.event.squares.length === 1 ? 'square' : 'squares'}, ${last.event.total} applause. ` : ''}
        {`${game.applause} of ${game.target} applause, ${game.calls} calls left.`}
      </p>
    </main>
  )
}
