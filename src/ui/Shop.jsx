import { useState } from 'react'
import { CONFIG } from '../data/config.js'
import { CUBE_PERKS } from '../data/perks.js'
import { FINAL_LEVEL, pendingCorners, pendingCubes, perkCost, perkLevel, perkMaxed, reachable } from '../game/engine.js'
import { format } from '../game/format.js'
import { NODE_LIST } from '../game/tree.js'

const many = (n, word) => `${format(n)} ${word}${n === 1 ? '' : 's'}`

function Cubes({ game, onPerk }) {
  const kind = 'cubes'
  return CUBE_PERKS.map((perk) => {
    const level = perkLevel(game, kind, perk.id)
    const maxed = perkMaxed(game, kind, perk)
    const cost = perkCost(game, kind, perk)
    return (
      <button key={perk.id} className="card" aria-disabled={maxed || game[kind] < cost} onClick={() => !maxed && onPerk(perk.id)}>
        <span className="card-main"><b>{perk.name} {level > 0 && <em>{level}{perk.max ? ` of ${perk.max}` : ''}</em>}</b><span>{perk.text}</span></span>
        <span className="price">{maxed ? 'Done' : format(cost)}</span>
      </button>
    )
  })
}

function Reset({ label, sure, gain, onGo, disabled, children }) {
  const [asking, setAsking] = useState(false)
  return (
    <div className="reset">
      {children}
      {asking && !disabled ? (
        <div className="buttons">
          <button className="button loud" onClick={() => { setAsking(false); onGo() }}>{sure} for {gain}</button>
          <button className="button" onClick={() => setAsking(false)}>Not yet</button>
        </div>
      ) : (
        <button className="button loud" disabled={disabled} onClick={() => setAsking(true)}>{label}</button>
      )}
    </div>
  )
}

export default function Shop({ game, stats, onTree, onPerk, onSquareOne, onCubeUp }) {
  const corners = pendingCorners(game, stats)
  const cubes = pendingCubes(game)
  const owned = NODE_LIST.filter((n) => perkLevel(game, 'corners', n.id)).length
  const ready = NODE_LIST.filter((n) => !perkMaxed(game, 'corners', n) && reachable(game, n.id) && perkCost(game, 'corners', n) <= game.corners).length
  return (
    <>
      <section>
        <h2>Back to Square One</h2>
        <Reset label="Go back to square one" sure="Start over" gain={many(corners, 'corner')} disabled={!corners} onGo={onSquareOne}>
          <p>Lose your dust, squad and upgrades. Keep your corners, and everything they buy.</p>
          <p className="stat">
            {corners ? <>Right now you’d get <b>{many(corners, 'corner')}</b>.</> : `Targets start dropping corners after the first ${CONFIG.cornersFrom}.`}
          </p>
        </Reset>
      </section>
      <section>
        <div className="heading"><h2>Skill Square</h2><p className="purse">{many(game.corners, 'corner')}</p></div>
        <p>{NODE_LIST.length} skills. It’s a skill tree, but square. You own {owned}, and can afford {ready} more right now.</p>
        <button className="button loud" onClick={onTree}>Open the Skill Square</button>
      </section>
      {(game.all.wins > 0 || game.all.cubings > 0) && (
        <section>
          <div className="heading"><h2>Cube Shop</h2><p className="purse">{many(game.cubes, 'cube')}</p></div>
          <Reset label="Cube up" sure="Cube up" gain={many(cubes, 'cube')} disabled={!cubes} onGo={onCubeUp}>
            <p>Lose everything above, corners included, and gain a dimension.</p>
            <p className="stat">
              {cubes ? <>Right now you’d get <b>{many(cubes, 'cube')}</b>. Every 5 targets past the Circle adds another.</> : `Break the Circle again, ${Math.max(1, FINAL_LEVEL + 1 - game.run.level)} targets from here.`}
            </p>
          </Reset>
          <Cubes game={game} onPerk={onPerk} />
        </section>
      )}
    </>
  )
}
