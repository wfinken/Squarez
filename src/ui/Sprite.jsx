import { memo } from 'react'
import { parseArt } from '../game/sprites.js'

const FILL = [null, 'var(--fg)', 'var(--accent)', 'var(--bg)']

// One of the drawings from src/data, for use outside the canvas.
export default memo(function Sprite({ rows, hidden = false }) {
  const { w, h, pixels } = parseArt(rows)
  const size = Math.max(w, h)
  const paths = ['', '', '', '']
  pixels.forEach((c, i) => {
    if (c) paths[hidden ? 1 : c] += `M${i % w} ${Math.floor(i / w)}h1v1h-1z`
  })
  return (
    <svg className="sprite" viewBox={`${(w - size) / 2} ${h - size} ${size} ${size}`} shapeRendering="crispEdges" aria-hidden="true">
      {paths.map((d, c) => d && <path key={c} d={d} fill={FILL[c]} />)}
    </svg>
  )
})
