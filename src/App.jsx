import { useCallback, useEffect, useRef, useState } from 'react'
import { PALETTES } from './data/palettes.js'
import { configure, play } from './game/audio.js'
import {
  buyPerk, buyUnit, buyUpgrade, catchShiny, catchUp, cubeUp, forget, levelInfo, newGame, pendingCorners,
  poke, squareOne, startHype, stats, tick,
} from './game/engine.js'
import { duration, format } from './game/format.js'
import { Scene } from './game/scene.js'
import { importSave, loadGame, loadSettings, saveGame, saveSettings } from './game/storage.js'
import Dialog from './ui/Dialog.jsx'
import Shop from './ui/Shop.jsx'
import Squad from './ui/Squad.jsx'
import Stuff from './ui/Stuff.jsx'
import Ticker from './ui/Ticker.jsx'
import Tree from './ui/Tree.jsx'

const TYPES = { bonk: 'bonks', pew: 'pews', boom: 'booms', zap: 'zaps' }

function open() {
  const saved = loadGame()
  if (!saved) return { game: newGame(), away: null }
  const seconds = (Date.now() - saved.at) / 1000
  const away = seconds > 60 ? catchUp(saved.game, seconds) : null
  return { game: saved.game, away: away?.earned > 0 ? away : null }
}

export default function App() {
  const [first] = useState(open)
  // The game is one object that changes in place, many times a second. `view`
  // is a copy for React to draw, refreshed a few times a second.
  const gameRef = useRef(first.game)
  const [view, setView] = useState(() => structuredClone(first.game))
  const [away, setAway] = useState(first.away)
  const [won, setWon] = useState(false)
  const [tree, setTree] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [tab, setTab] = useState('squad')
  const [toasts, setToasts] = useState([])
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const toastId = useRef(0)

  const refresh = useCallback(() => setView(structuredClone(gameRef.current)), [])
  const toast = useCallback((title, text) => {
    const id = toastId.current++
    setToasts((all) => [...all.slice(-2), { id, title, text }])
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), 5000)
  }, [])

  const announce = useCallback((events) => {
    for (const event of events) {
      if (event.type === 'broken') {
        sceneRef.current?.burst(event.king || event.final)
        if (event.final && gameRef.current.all.wins === 1) setTimeout(() => setWon(true), 1800)
      }
      if (event.type === 'achievement') {
        play('achievement')
        toast(event.achievement.name, event.achievement.text)
      }
    }
  }, [toast])

  const pokeIt = useCallback(() => {
    const result = poke(gameRef.current)
    sceneRef.current.showPoke(result)
    announce(result.events)
  }, [announce])

  const hype = useCallback(() => {
    if (startHype(gameRef.current)) {
      play('hype')
      refresh()
    }
  }, [refresh])

  // The game loop
  useEffect(() => {
    const scene = new Scene(canvasRef.current)
    sceneRef.current = scene
    let frame
    let last = performance.now()
    let shown = 0
    const loop = (now) => {
      const seconds = Math.max(0, now - last) / 1000 // the first frame can predate `last`
      last = now
      // Browsers pause hidden tabs. Make up the lost time when they come back.
      if (seconds > 5) catchUp(gameRef.current, seconds)
      else announce(tick(gameRef.current, seconds))
      scene.frame(Math.min(seconds, 0.05), gameRef.current, stats(gameRef.current))
      if (now - shown > 160) {
        shown = now
        refresh()
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    const watch = new ResizeObserver(() => scene.resize())
    watch.observe(canvasRef.current.parentElement)
    const save = () => saveGame(gameRef.current)
    const timer = setInterval(save, 10000)
    const hide = () => document.hidden && save()
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', save)
    }
  }, [announce, refresh])

  useEffect(() => {
    const palette = PALETTES.find((p) => p.id === settings.palette) ?? PALETTES[0]
    for (const key of ['bg', 'fg', 'accent']) document.documentElement.style.setProperty(`--${key}`, palette[key])
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.bg)
    sceneRef.current.setPalette(palette)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    sceneRef.current.settings = { ...settings, shake: settings.shake && !still }
    saveSettings(settings)
    const wake = () => configure(settings)
    if (navigator.userActivation?.hasBeenActive) wake()
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [settings])

  useEffect(() => {
    const key = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      if (e.target.closest?.('button, textarea, input')) return
      if (e.key === ' ') {
        e.preventDefault()
        pokeIt()
      } else if (e.key.toLowerCase() === 'h') hype()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [pokeIt, hype])

  const touch = (e) => {
    if (e.button) return
    if (sceneRef.current.touch(e.clientX, e.clientY)) {
      const { shiny, amount } = catchShiny(gameRef.current)
      play('shiny')
      toast(shiny.name, amount ? `${shiny.text}: ${format(amount)}` : shiny.text)
    } else pokeIt()
  }

  // Anything the player can buy or do goes through here.
  const act = (sound, run) => {
    if (!run(gameRef.current)) return
    play(sound)
    saveGame(gameRef.current)
    refresh()
  }
  const replace = (game) => {
    gameRef.current = game
    saveGame(game)
    refresh()
  }
  const load = (text) => {
    const saved = importSave(text)
    if (saved) replace(saved.game)
    return Boolean(saved)
  }

  const s = stats(view)
  const { run } = view
  const info = levelInfo(run.level)
  const corners = pendingCorners(view, s)
  const shopOpen = corners > 0 || view.all.resets > 0 || view.all.cubings > 0
  const behind = run.pile > s.carry * 25 && s.dps * s.dust > s.carry
  const tabs = [['squad', 'Squad'], ...(shopOpen ? [['shop', 'Corners']] : []), ['stuff', 'Stuff']]
  const current = tabs.some(([id]) => id === tab) ? tab : 'squad'

  return (
    <div className="app">
      <main className="stage">
        <h1 className="sr-only">Squarez</h1>
        <div className="sky">
          <canvas ref={canvasRef} onPointerDown={touch} role="img" aria-label={`Your squad attacking ${info.name}. Press space to poke it.`} />
        </div>
        <header className="hud">
          <div className="dust">
            <strong>{format(run.dust)}</strong> <span>dust</span>
            <p>{format(Number.isFinite(s.carry) && run.pile > 0 ? s.carry : Math.min(s.carry, s.dps * s.dust))} a second</p>
          </div>
          <div className="target">
            <p className="target-name"><b>{info.name}</b> <span>{run.level + 1}</span></p>
            <div className="bar" role="progressbar" aria-label="Health" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((run.hp / info.hp) * 100)}>
              <span style={{ '--p': Math.max(0, run.hp / info.hp) }} />
            </div>
            <p>{format(run.hp)} left. {info.target.weak ? <>Hates <b>{TYPES[info.target.weak]}</b>{info.target.resist && <>, laughs at {TYPES[info.target.resist]}</>}.</> : info.target.text}</p>
          </div>
        </header>
        <footer className="low">
          <div className="low-row">
            <p className="flow">
              {format(s.dps)} damage a second
              {run.pile > 1 && <><br />{format(run.pile)} dust on the floor{behind && <b className="nudge">Hire someone to carry it!</b>}</>}
            </p>
            <button className={`hype${run.hyped > 0 || s['hype.always'] ? ' going' : ''}`} disabled={run.hype < 1 || s['hype.always'] > 0} onClick={hype}>
              <span style={{ '--p': s['hype.always'] ? 1 : run.hyped > 0 ? run.hyped / (10 * s['hype.length']) : run.hype }} />
              <b>{run.hyped > 0 || s['hype.always'] ? 'HYPE!!!' : 'HYPE'}</b>
            </button>
          </div>
          <Ticker gameRef={gameRef} />
        </footer>
        <div className="toasts" role="status">
          {toasts.map((t) => <p key={t.id}><b>{t.title}</b>{t.text}</p>)}
        </div>
      </main>

      <aside className="panel">
        <nav className="tabs" aria-label="Panels">
          {tabs.map(([id, label]) => (
            <button key={id} aria-current={id === current ? 'true' : undefined} onClick={() => setTab(id)}>
              {label}{id === 'shop' && (view.corners > 0 || corners > 0) && <small>{view.corners > 0 ? format(view.corners) : `+${format(corners)}`}</small>}
            </button>
          ))}
        </nav>
        <div className="scroll">
          {current === 'squad' && (
            <Squad
              game={view} stats={s} target={info.target}
              onUnit={(unit, count) => act('buy', (game) => buyUnit(game, unit, count))}
              onUpgrade={(id) => act('upgrade', (game) => buyUpgrade(game, id))}
              onAuto={(key) => act('buy', (game) => { game.auto[key] = !game.auto[key]; return true })}
            />
          )}
          {current === 'shop' && (
            <Shop
              game={view} stats={s} onTree={() => setTree(true)}
              onPerk={(id) => act('upgrade', (game) => buyPerk(game, 'cubes', id))}
              onSquareOne={() => { act('reset', squareOne); setTree(true) }}
              onCubeUp={() => act('reset', cubeUp)}
            />
          )}
          {current === 'stuff' && (
            <Stuff game={view} settings={settings} onSettings={(change) => setSettings((old) => ({ ...old, ...change }))} onImport={load} onErase={() => replace(newGame())} />
          )}
        </div>
      </aside>

      {away && (
        <Dialog title="You left them alone" button="Back to work" onClose={() => setAway(null)}>
          <p>In {duration(away.seconds)}, the squad made <b>{format(away.earned)} dust</b>{away.broken > 0 && <> and broke {format(away.broken)} {away.broken === 1 ? 'thing' : 'things'}</>}. Nobody was hurt. Several were injured.</p>
        </Dialog>
      )}
      {tree && (
        <Tree
          game={view} onClose={() => setTree(false)}
          onBuy={(id) => act('upgrade', (game) => buyPerk(game, 'corners', id))}
          onForget={() => act('reset', forget)}
        />
      )}
      {won && (
        <Dialog title="You squared the Circle" button="Obviously" onClose={() => { setWon(false); setTab('shop') }}>
          <p>The thing that sent the brick is now dust. The hut is safe. The dust is, frankly, everywhere.</p>
          <p>The squad looks at the last bit of Circle, and one of them notices that it has a side. And another side. And <b>depth</b>.</p>
          <p>The Cube Shop is open. Also, there’s another brick.</p>
        </Dialog>
      )}
    </div>
  )
}
