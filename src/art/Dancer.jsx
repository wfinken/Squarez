// The squarez. Each outfit has its own colour, pattern and hat, so nobody has
// to rely on colour alone. Drawn in a 100 by 100 box.
import { memo } from 'react'

const INK = '#1c1220'

const LOOKS = [
  { body: '#2f5be0', dark: '#1d3da8', light: '#dfe8ff' },
  { body: '#e8402f', dark: '#a82318', light: '#ffe1d6' },
  { body: '#f7b21b', dark: '#c77c05', light: '#fff3c9' },
  { body: '#8a35a8', dark: '#5d1c76', light: '#f3d6ff' },
  { body: '#fff6e0', dark: '#1c1220', light: '#fff6e0' },
]

const PATTERNS = [
  // Polka dots
  <g key="dots" fill="#dfe8ff">
    {[[24, 74], [41, 74], [59, 74], [76, 74], [32, 84], [50, 84], [68, 84]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
    ))}
  </g>,
  // Gingham
  <g key="checks" fill="#ffe1d6">
    <path d="M22 67h9v23h-9zM40 67h9v23h-9zM58 67h9v23h-9zM76 67h8v23h-8z" opacity=".55" />
    <path d="M15 71h70v8H15zM15 85h70v5H15z" opacity=".55" />
  </g>,
  // Stripes
  <path key="stripes" d="M22 67h7v23h-7zM37 67h7v23h-7zM56 67h7v23h-7zM71 67h7v23h-7z" fill="#a55a00" />,
  // Diamonds
  <path
    key="diamonds"
    d="m26 68 8 10-8 10-8-10zM50 68l8 10-8 10-8-10zM74 68l8 10-8 10-8-10z"
    fill="#f3d6ff"
  />,
  // The Mayor's sash and buttons
  <g key="sash">
    <path d="M15 67h70v23H15z" fill={INK} />
    <path d="M15 67h16l28 23H43z" fill="#f7b21b" />
    <circle cx="70" cy="75" r="3.5" fill="#f7b21b" />
  </g>,
]

const HATS = [
  // Cowboy hat
  <g key="cowboy">
    <path d="M30 27c0-15 5-22 11-22 5 0 6 3 9 3s4-3 9-3c6 0 11 7 11 22z" fill="#dfe8ff" />
    <path d="M4 20c5 7 14 9 46 9s41-2 46-9c1 10-8 17-19 17H23C12 37 3 30 4 20z" fill="#dfe8ff" />
    <path d="M29 23h42v6H29z" fill="#1d3da8" />
  </g>,
  // Pigtails and bows
  <g key="bows">
    <path d="M24 26 5 13v27zM24 26l15-13-3 21zM76 26l19-13v27zM76 26 61 13l3 21z" fill="#ffe1d6" />
    <circle cx="24" cy="26" r="6" fill="#a82318" />
    <circle cx="76" cy="26" r="6" fill="#a82318" />
  </g>,
  // Straw boater
  <g key="boater">
    <path d="M27 8h46v20H27z" fill="#fff3c9" />
    <path d="M27 18h46v8H27z" fill={INK} />
    <rect x="12" y="26" width="76" height="8" rx="4" fill="#fff3c9" />
  </g>,
  // Flowers
  <g key="flowers">
    {[26, 50, 74].map((x, i) => (
      <g key={x} transform={`translate(${x} ${i === 1 ? 20 : 25})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} r="6.5" cy="-7.5" transform={`rotate(${a})`} fill={i === 1 ? '#fff6e0' : '#f7a3c4'} />
        ))}
        <circle r="5" fill="#f7b21b" />
      </g>
    ))}
  </g>,
  // Top hat
  <g key="top">
    <path d="M30 0h40v28H30z" fill={INK} />
    <path d="M30 18h40v7H30z" fill="#f7b21b" />
    <rect x="16" y="26" width="68" height="8" rx="4" fill={INK} />
  </g>,
]

export const Dancer = memo(function Dancer({ outfit, happy = false }) {
  const look = LOOKS[outfit]
  return (
    <svg className="dancer" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M27 86h16v11H22c0-4 2-5 5-5zM57 86h16v6c3 0 5 1 5 5H57z" fill={INK} />
      <rect x="15" y="25" width="70" height="65" rx="7" fill={look.body} />
      {PATTERNS[outfit]}
      <path d="M15 65h70v4H15z" fill={look.dark} />
      <rect x="15" y="25" width="70" height="65" rx="7" fill="none" stroke={INK} strokeWidth="3.5" />
      {happy ? (
        <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
          <path d="M28 46c2-6 10-6 12 0M60 46c2-6 10-6 12 0" />
          <path d="M38 51c3 10 21 10 24 0z" fill="#fff" strokeWidth="3" strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <circle cx="35" cy="45" r="7.5" fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx="65" cy="45" r="7.5" fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx="36.5" cy="46" r="3.8" fill={INK} />
          <circle cx="63.5" cy="46" r="3.8" fill={INK} />
          <path d="M42 56c4 4 12 4 16 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {outfit === 4 && <path d="M50 53c-5-5-15-3-17 3 7 3 13 2 17-2 4 4 10 5 17 2-2-6-12-8-17-3z" fill="#8d8494" />}
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">{HATS[outfit]}</g>
    </svg>
  )
})

export function Hay() {
  return (
    <svg className="dancer" viewBox="0 0 100 100" aria-hidden="true">
      <path d="m10 38 14-14h66v50L78 88H10z" fill="#dba432" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M10 38h68v50M78 38l12-14" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M28 38v50M60 38v50M28 38l13-14M60 38l13-14" stroke="#e8402f" strokeWidth="5" />
      <path d="M36 50h14M14 62h9M36 74h18M66 56h7M65 76h8M16 78h7" stroke="#8d5f0b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function LooseCow() {
  return (
    <svg className="dancer" viewBox="0 0 100 100" aria-hidden="true">
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <path d="M22 80h12v16H22zM66 80h12v16H66z" fill={INK} />
        <path d="M20 22C8 20 8 10 12 5c3 8 9 9 18 12zM80 22c12-2 12-12 8-17-3 8-9 9-18 12z" fill="#fff3c9" />
        <path d="M18 32C6 28 2 34 3 42c8 3 14 0 17-3zM82 32c12-4 16 2 15 10-8 3-14 0-17-3z" fill={INK} />
        <rect x="17" y="17" width="66" height="68" rx="8" fill="#fffaf0" />
      </g>
      <path d="M19 26c0-5 2-7 7-7h20c2 12-4 24-14 26-6 1-11-2-13-6zM81 70c-8 0-15 4-15 13h8c5 0 7-2 7-6z" fill={INK} />
      <circle cx="36" cy="38" r="7" fill="#fff" />
      <circle cx="64" cy="38" r="7" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="38" cy="39" r="3.6" fill={INK} />
      <circle cx="62" cy="39" r="3.6" fill={INK} />
      <rect x="25" y="52" width="50" height="25" rx="11" fill="#f7a3b4" stroke={INK} strokeWidth="3" />
      <circle cx="40" cy="62" r="3.5" fill={INK} />
      <circle cx="60" cy="62" r="3.5" fill={INK} />
      <path d="M40 70c6 3 14 3 20 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
