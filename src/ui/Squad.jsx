import { useState } from 'react'
import { affordable, milestones, nextMilestone, openUpgrades, unitCost, visibleUnits } from '../game/engine.js'
import { format } from '../game/format.js'
import Sprite from './Sprite.jsx'

const TYPES = { bonk: 'Bonk', pew: 'Pew', boom: 'Boom', zap: 'Zap', haul: 'Carry' }
const AMOUNTS = [1, 10, 'Max']

export default function Squad({ game, stats, target, onUnit, onUpgrade, onAuto }) {
  const [amount, setAmount] = useState(1)
  const upgrades = openUpgrades(game)
  const { run } = game

  return (
    <>
      {upgrades.length > 0 && (
        <section>
          <h2>Upgrades</h2>
          {upgrades.slice(0, 4).map((u) => (
            <button key={u.id} className="card upgrade" aria-disabled={u.cost > run.dust} onClick={() => onUpgrade(u.id)}>
              <span className="card-main"><b>{u.name}</b><span>{u.text}</span>{gain(u) && <span className="effect">{gain(u)}</span>}</span>
              <span className="price">{format(u.cost)}</span>
            </button>
          ))}
          {upgrades.length > 4 && <p className="more">{upgrades.length - 4} more after these</p>}
        </section>
      )}
      <section>
        <div className="heading">
          <h2>Squad</h2>
          <div className="choice" role="group" aria-label="How many to hire">
            {AMOUNTS.map((a) => <button key={a} aria-pressed={a === amount} onClick={() => setAmount(a)}>{a === 'Max' ? a : `×${a}`}</button>)}
          </div>
        </div>
        {visibleUnits(game).map((unit) => {
          const met = game.met.includes(unit.id)
          const owned = run.units[unit.id] ?? 0
          const count = amount === 'Max' ? Math.max(1, affordable(game, unit, stats)) : amount
          const cost = unitCost(game, unit, count, stats)
          const known = met || cost <= run.dust * 4 || run.earned > unit.cost / 3
          const next = nextMilestone(owned)
          const before = milestones(owned) ? Math.max(0, ...[10, 25, 50, 75, 100, 150, 200, Math.floor(owned / 50) * 50].filter((m) => m <= owned)) : 0
          const each = stats.each[unit.id]
          return (
            <button key={unit.id} className="card unit" aria-disabled={cost > run.dust} onClick={() => onUnit(unit, count)}>
              <Sprite rows={unit.art[0]} hidden={!known} />
              <span className="card-main">
                <b>{known ? unit.name : '???'} {owned > 0 && <em>{owned}</em>}</b>
                <span>{known ? unit.text : 'Someone is hiding behind the hut.'}</span>
                {known && (
                  <span className="effect">
                    <i className={target.weak === unit.type ? 'type good' : 'type'}>{TYPES[unit.type]}</i>
                    {unit.type === 'haul' ? `${format(each)} dust a second each` : `${format(each)} damage a second each`}
                  </span>
                )}
                {owned > 0 && (
                  <span className="doubling" aria-label={`Doubles at ${next}`}>
                    <span style={{ '--p': (owned - before) / (next - before) }} />
                    <small>×2 at {next}</small>
                  </span>
                )}
              </span>
              <span className="price">{format(cost)}{count > 1 && <small>for {count}</small>}</span>
            </button>
          )
        })}
      </section>
      {(stats.foreman > 0 || stats.buyer > 0) && (
        <section>
          <h2>Staff</h2>
          {stats.foreman > 0 && <Switch label="Foreman hires the squad" on={game.auto.foreman} onChange={() => onAuto('foreman')} />}
          {stats.buyer > 0 && <Switch label="Intern buys upgrades" on={game.auto.buyer} onChange={() => onAuto('buyer')} />}
        </section>
      )}
    </>
  )
}

// What a one-unit upgrade does. The others say so in their own words.
function gain({ effects, needs }) {
  const [{ on, x, per }] = effects
  return needs[on] && !per && effects.length === 1 ? `They work ${x === 2 ? 'twice' : `${x} times`} as hard` : null
}

export function Switch({ label, on, onChange }) {
  return (
    <button className="switch" role="switch" aria-checked={on} onClick={onChange}>
      <span>{label}</span><span className="knob">{on ? 'On' : 'Off'}</span>
    </button>
  )
}
