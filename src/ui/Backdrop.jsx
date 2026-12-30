const BULBS = Array.from({ length: 25 }, (_, i) => {
  const t = (i % 5 + 0.5) / 5
  return { x: (Math.floor(i / 5) + t) * 240, y: 6 + 4 * 34 * t * (1 - t), i }
})
const COLOURS = ['#ffd34d', '#fff3c9', '#ff8f6b', '#8fe0c0']

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="lights" viewBox="0 0 1200 60" preserveAspectRatio="xMidYMin slice">
        <path d={Array.from({ length: 5 }, (_, i) => `M${i * 240} 4q120 72 240 0`).join('')} fill="none" stroke="#2a0a0c" strokeWidth="3" />
        {BULBS.map(({ x, y, i }) => (
          <g key={i} className={i % 2 ? 'bulb odd' : 'bulb'}>
            <path d={`M${x - 3} ${y - 2}h6v6h-6z`} fill="#2a0a0c" />
            <circle cx={x} cy={y + 9} r="6.5" fill={COLOURS[i % 4]} />
          </g>
        ))}
      </svg>
    </div>
  )
}
