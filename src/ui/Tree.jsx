import { useEffect, useRef, useState } from 'react'
import { perkCost, perkLevel, perkMaxed, reachable } from '../game/engine.js'
import { format } from '../game/format.js'
import { PROPS } from '../game/sprites.js'
import { NODES, NODE_LIST, describe } from '../game/tree.js'
import { UNITS } from '../data/units.js'
import Sprite from './Sprite.jsx'

const ART = { ...PROPS, ...Object.fromEntries(UNITS.map((u) => [u.id, u.art[0]])) }
const SIZE = { small: 36, start: 58, big: 46, key: 50 }
const ZOOMS = [30, 44, 64, 92]
const ALL = Object.values(NODES)
const span = (key, pick) => pick(...ALL.map((n) => n[key]))
const [LEFT, RIGHT, TOP, BOTTOM] = [span('x', Math.min), span('x', Math.max), span('y', Math.min), span('y', Math.max)]
const LINKS = ALL.flatMap((a) => a.links.filter((id) => id > a.id).map((id) => [a, NODES[id]]))

export default function Tree({ game, onBuy, onForget, onClose }) {
  const [picked, setPicked] = useState('start')
  const [zoom, setZoom] = useState(2)
  const [sure, setSure] = useState(false)
  const dialog = useRef(null)
  const map = useRef(null)
  const drag = useRef(null)
  const gap = ZOOMS[zoom]
  const px = (n) => (n.x - LEFT + 1.5) * gap
  const py = (n) => (n.y - TOP + 1.5) * gap
  const width = (RIGHT - LEFT + 3) * gap
  const height = (BOTTOM - TOP + 3) * gap

  useEffect(() => {
    const el = dialog.current
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])
  // Keep the chosen skill in the middle when the map opens or changes size.
  const centre = useRef(null)
  useEffect(() => {
    centre.current = () => {
      const el = map.current
      el.scrollLeft = px(NODES[picked]) - el.clientWidth / 2
      el.scrollTop = py(NODES[picked]) - el.clientHeight / 2
    }
  })
  useEffect(() => centre.current(), [zoom])

  const owned = (id) => id === 'start' || perkLevel(game, 'corners', id) > 0
  const node = NODES[picked]
  const level = perkLevel(game, 'corners', picked)
  const maxed = picked !== 'start' && perkMaxed(game, 'corners', node)
  const near = picked !== 'start' && reachable(game, picked)
  const cost = perkCost(game, 'corners', node)

  // Arrow keys walk along the lines.
  const walk = (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!way || !e.target.dataset.node) return
    e.preventDefault()
    const from = NODES[e.target.dataset.node]
    const [best] = from.links.map((id) => NODES[id])
      .map((n) => ({ n, along: ((n.x - from.x) * way[0] + (n.y - from.y) * way[1]) / Math.hypot(n.x - from.x, n.y - from.y) }))
      .filter((o) => o.along > 0.3).sort((a, b) => b.along - a.along)
    if (!best) return
    setPicked(best.n.id)
    const el = map.current.querySelector(`[data-node="${best.n.id}"]`)
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center', inline: 'center' })
  }

  // Dragging with a mouse. Touch screens scroll the map by themselves.
  const down = (e) => {
    if (e.pointerType === 'mouse' && !e.button) drag.current = { x: e.clientX, y: e.clientY, left: map.current.scrollLeft, top: map.current.scrollTop }
  }
  const move = (e) => {
    const d = drag.current
    if (!d || !e.buttons) return
    map.current.scrollLeft = d.left + d.x - e.clientX
    map.current.scrollTop = d.top + d.y - e.clientY
  }

  return (
    <dialog ref={dialog} className="tree" aria-label="Skill Square" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <h2>Skill Square</h2>
        <p className="purse">{format(game.corners)} {game.corners === 1 ? 'corner' : 'corners'}</p>
        <div className="buttons">
          <button className="button" aria-label="Zoom out" disabled={!zoom} onClick={() => setZoom(zoom - 1)}>−</button>
          <button className="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)}>+</button>
          <button className="button loud" onClick={onClose}>Close</button>
        </div>
      </header>
      <div className="map" ref={map} onPointerDown={down} onPointerMove={move} onKeyDown={walk}>
        <div style={{ width, height }}>
          <svg width={width} height={height} shapeRendering="crispEdges" aria-hidden="true">
            {LINKS.map(([a, b]) => {
              const both = owned(a.id) && owned(b.id)
              const one = owned(a.id) || owned(b.id)
              return <line key={a.id + b.id} x1={px(a)} y1={py(a)} x2={px(b)} y2={py(b)} stroke={both ? 'var(--accent)' : 'var(--fg)'} strokeWidth={both ? 9 : 3} strokeDasharray={one ? undefined : '3 6'} />
            })}
          </svg>
          {ALL.map((n) => {
            const have = owned(n.id)
            const open = n.id !== 'start' && !perkMaxed(game, 'corners', n) && reachable(game, n.id)
            const ready = open && perkCost(game, 'corners', n) <= game.corners
            const size = Math.round(SIZE[n.kind] * [0.5, 0.7, 1, 1.4][zoom])
            return (
              <button
                key={n.id} data-node={n.id} style={{ left: px(n), top: py(n), width: size, height: size }}
                className={`node ${n.kind}${have ? ' have' : ''}${open ? ' open' : ''}${ready ? ' ready' : ''}`}
                aria-label={`${n.name}${have ? ', owned' : ready ? ', can buy' : ''}`} aria-pressed={n.id === picked}
                tabIndex={n.id === picked ? 0 : -1}
                onClick={(e) => {
                  const d = drag.current
                  if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 && e.detail) return
                  setPicked(n.id)
                }}
                onDoubleClick={() => ready && onBuy(n.id)}
              >
                <Sprite rows={ART[n.icon]} />
              </button>
            )
          })}
        </div>
      </div>
      <footer>
        <div className="about" aria-live="polite">
          <h3>{node.name} {level > 0 && <em>{node.max > 1 ? `${level} of ${node.max}` : 'Owned'}</em>}</h3>
          {node.rule && <p>{node.rule}</p>}
          {node.effects.length > 0 && <p className="effect">{describe(node.effects).join('. ')}.</p>}
          {node.text && <p>{node.text}</p>}
        </div>
        {picked === 'start' ? (
          sure ? (
            <div className="buttons">
              <button className="button loud" onClick={() => { onForget(); setSure(false) }}>Yes, hand it all back</button>
              <button className="button" onClick={() => setSure(false)}>Keep it</button>
            </div>
          ) : <button className="button" disabled={!NODE_LIST.some((n) => owned(n.id))} onClick={() => setSure(true)}>Unlearn everything, free</button>
        ) : maxed ? null : (
          <button className="button loud" disabled={!near || cost > game.corners} onClick={() => onBuy(picked)}>
            {near ? `Learn for ${format(cost)} ${cost === 1 ? 'corner' : 'corners'}` : `Not connected yet (${format(cost)})`}
          </button>
        )}
      </footer>
    </dialog>
  )
}
