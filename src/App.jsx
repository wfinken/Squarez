import { useEffect, useState } from 'react'
import { configure, setBand } from './game/audio.js'
import { createGame } from './game/engine.js'
import { dayKey, load, loadGame, loadRecords, record, save } from './game/storage.js'
import Backdrop from './ui/Backdrop.jsx'
import Game from './ui/Game.jsx'
import HowTo from './ui/HowTo.jsx'
import Menu from './ui/Menu.jsx'
import Records from './ui/Records.jsx'
import Settings from './ui/Settings.jsx'

const DEFAULTS = { music: true, sound: true, marks: true }
const MENU_BAND = ['goat', 'bear', 'raccoon', 'goose', 'pig']
const ended = (game) => game.phase === 'over' || game.phase === 'won'

const newGame = (mode) =>
  createGame(mode === 'daily' ? `daily-${dayKey()}` : `free-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`, mode)

// Yesterday's hoedown can't be carried on today.
const saved = (mode) => {
  const game = loadGame(mode)
  if (!game || (mode === 'daily' && game.seed !== `daily-${dayKey()}`)) return null
  return game
}

export default function App() {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...load('settings', {}) }))
  const [records, setRecords] = useState(loadRecords)
  const [game, setGameState] = useState(null)
  const [night, setNight] = useState(0)
  const [dialog, setDialog] = useState(null)

  useEffect(() => save('settings', settings), [settings])
  useEffect(() => setBand(game ? game.band.map((m) => m.id) : MENU_BAND), [game])
  // Sound can only start from a tap or a key press.
  useEffect(() => {
    const wake = () => configure(settings)
    if (navigator.userActivation?.hasBeenActive) wake()
    window.addEventListener('pointerup', wake)
    window.addEventListener('keydown', wake)
    return () => {
      window.removeEventListener('pointerup', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [settings])

  const setGame = (state) => {
    let next = state
    if (ended(state) && !ended(game)) {
      const tallied = record(records, state, state.countedSquares !== undefined)
      setRecords(tallied)
      save('records', tallied)
      next = { ...state, countedSquares: state.stats.squares }
    }
    setGameState(next)
    save(`game-${next.mode}`, next.phase === 'over' ? null : next)
  }

  const start = (mode, fresh = false) => {
    const state = (!fresh && saved(mode)) || newGame(mode)
    setGameState(state)
    save(`game-${mode}`, state)
    setNight((n) => n + 1)
    if (!load('seen', false)) {
      save('seen', true)
      setDialog('how')
    }
  }

  const close = () => setDialog(null)
  return (
    <>
      <Backdrop />
      {game ? (
        <Game
          key={night}
          game={game}
          setGame={setGame}
          best={records.best}
          marksOn={settings.marks}
          paused={Boolean(dialog)}
          onAgain={() => start(game.mode, true)}
          onMenu={() => setGameState(null)}
          onOpen={setDialog}
        />
      ) : (
        <Menu today={records.daily[dayKey()]} daily={saved('daily')} free={saved('free')} onPlay={(mode) => start(mode)} onOpen={setDialog} />
      )}
      {dialog === 'how' && <HowTo onClose={close} />}
      {dialog === 'records' && <Records records={records} onClose={close} />}
      {dialog === 'settings' && (
        <Settings
          settings={settings}
          onChange={(change) => setSettings((s) => ({ ...s, ...change }))}
          onClose={close}
          onRestart={game && (() => {
            close()
            start(game.mode, true)
          })}
        />
      )}
    </>
  )
}
