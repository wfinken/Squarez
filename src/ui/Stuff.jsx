import { useState } from 'react'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { CONFIG } from '../data/config.js'
import { PALETTES } from '../data/palettes.js'
import { duration, format } from '../game/format.js'
import { exportSave } from '../game/storage.js'
import { Switch } from './Squad.jsx'

const STATS = [
  ['Time played', (a) => duration(a.time)],
  ['Dust, ever', (a) => format(a.earned)],
  ['Things broken', (a) => format(a.broken)],
  ['Furthest target', (a) => format(a.best + 1)],
  ['Pokes', (a) => format(a.pokes)],
  ['Gold squares', (a) => format(a.shinies)],
  ['Trips to square one', (a) => format(a.resets)],
  ['Circles broken', (a) => format(a.wins)],
]

export default function Stuff({ game, settings, onSettings, onImport, onErase }) {
  const [note, setNote] = useState('')
  const [text, setText] = useState('')
  const [sure, setSure] = useState(false)
  const done = game.achievements.length
  const set = (key) => <Switch key={key[0]} label={key[1]} on={settings[key[0]]} onChange={() => onSettings({ [key[0]]: !settings[key[0]] })} />

  const copy = async () => {
    const save = exportSave(game)
    try {
      await navigator.clipboard.writeText(save)
      setNote('Copied. Put it somewhere safe.')
    } catch {
      setText(save)
      setNote('Couldn’t copy, so here it is.')
    }
  }

  return (
    <>
      <section>
        <h2>Settings</h2>
        {[['sound', 'Bleeps'], ['music', 'Music'], ['shouts', 'Squad shouting'], ['shake', 'Screen shake']].map(set)}
      </section>
      <section>
        <h2>Colours</h2>
        <p>Three at a time. More unlock with achievements.</p>
        <div className="palettes">
          {PALETTES.map((p) => {
            const locked = done < p.needs
            return (
              <button key={p.id} className="palette" aria-pressed={settings.palette === p.id} aria-disabled={locked} onClick={() => !locked && onSettings({ palette: p.id })}>
                {locked ? <span className="swatch locked" /> : <span className="swatch"><i style={{ background: p.bg }} /><i style={{ background: p.fg }} /><i style={{ background: p.accent }} /></span>}
                <span>{locked ? `At ${p.needs}` : p.name}</span>
              </button>
            )
          })}
        </div>
      </section>
      <section>
        <div className="heading"><h2>Achievements</h2><p className="purse">{done} of {ACHIEVEMENTS.length}</p></div>
        <p>Each one adds {CONFIG.achievementBoost * 100}% damage.</p>
        <ul className="achievements">
          {ACHIEVEMENTS.map((a) => {
            const got = game.achievements.includes(a.id)
            return <li key={a.id} className={got ? 'got' : ''}><b>{got ? a.name : '???'}</b><span>{a.text}</span></li>
          })}
        </ul>
      </section>
      <section>
        <h2>Numbers</h2>
        <dl>{STATS.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value(game.all)}</dd></div>)}</dl>
      </section>
      <section>
        <h2>Your save</h2>
        <p>It lives in this browser. To move it, copy it here and paste it there.</p>
        <textarea aria-label="Paste a save here" placeholder="Paste a save here" rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="buttons">
          <button className="button" onClick={copy}>Copy save</button>
          <button className="button" disabled={!text.trim()} onClick={() => { const ok = onImport(text); setNote(ok ? 'Loaded.' : 'That isn’t a Squarez save.'); if (ok) setText('') }}>Load save</button>
          {sure
            ? <button className="button loud" onClick={() => { onErase(); setSure(false) }}>Yes, erase it all</button>
            : <button className="button" onClick={() => setSure(true)}>Erase everything</button>}
        </div>
        <p role="status">{note}</p>
      </section>
    </>
  )
}
