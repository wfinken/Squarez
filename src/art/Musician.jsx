// The band: animals with square heads, each holding an instrument.
// Drawn in a 120 by 120 box, with the head at 22 to 82 across and 14 to 66 down.
import { memo } from 'react'

const INK = '#1c1220'
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

const eyes = (y = 36, l = 40, r = 64, size = 5.5) => (
  <g>
    {[l, r].map((x) => (
      <g key={x}>
        <circle cx={x} cy={y} r={size} fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx={x + 1} cy={y + 1} r={size / 2} fill={INK} />
      </g>
    ))}
  </g>
)
const roundEars = (fill, inner, r = 11) => (
  <g>
    {[27, 77].map((x) => (
      <g key={x}>
        <circle cx={x} cy="16" r={r} fill={fill} {...line} />
        <circle cx={x} cy="16" r={r / 2} fill={inner} />
      </g>
    ))}
  </g>
)
const pointEars = (fill, inner) => (
  <g>
    <path d="M23 26 22 0l22 15zM81 26 82 0 60 15z" fill={fill} {...line} />
    <path d="m27 17 0-9 8 7zM77 17V8l-8 7z" fill={inner} />
  </g>
)
const muzzle = (fill, nose = INK) => (
  <g>
    <rect x="36" y="44" width="32" height="19" rx="8" fill={fill} {...line} strokeWidth="2.5" />
    <path d="M46 46h12l-6 7z" fill={nose} />
    <path d="M52 53c0 5-6 6-8 3M52 53c0 5 6 6 8 3" fill="none" {...line} strokeWidth="2" />
  </g>
)

const ANIMALS = {
  goose: { fur: '#fffaf0', coat: '#2f5be0', face: <g>{eyes(32)}<path d="M36 44c10-6 22-6 32 0l-6 13H42z" fill="#f58a1f" {...line} /><path d="M38 47h28" {...line} strokeWidth="2" /></g> },
  goat: { fur: '#d9c7ad', coat: '#8a35a8', back: <path d="M36 16C32 2 22-2 14 4c8 2 10 8 12 16zM68 16C72 2 82-2 90 4c-8 2-10 8-12 16zM22 32 8 38c2 8 10 8 14 4zM82 32l14 6c-2 8-10 8-14 4z" fill="#fff3c9" {...line} />, face: <g>{eyes()}{muzzle('#f3e8d6', '#d8798c')}<path d="M44 63h16l-8 15z" fill="#fffaf0" {...line} /></g> },
  bear: { fur: '#8a5130', coat: '#e8402f', back: roundEars('#8a5130', '#d9a06f'), face: <g>{eyes()}{muzzle('#e0b186')}</g> },
  raccoon: { fur: '#9a9aa8', coat: '#f7b21b', back: pointEars('#9a9aa8', INK), face: <g><path d="M24 28h22l6 6 6-6h22v14l-18 4-10-6-10 6-18-4z" fill={INK} />{eyes()}{muzzle('#fffaf0')}</g> },
  pig: { fur: '#f79ab0', coat: '#2f8f5b', back: pointEars('#f79ab0', '#d8607c'), face: <g>{eyes(34)}<rect x="37" y="43" width="30" height="18" rx="8" fill="#ffc2cf" {...line} strokeWidth="2.5" /><ellipse cx="46" cy="52" rx="3" ry="4.5" fill={INK} /><ellipse cx="58" cy="52" rx="3" ry="4.5" fill={INK} /></g> },
  rooster: { fur: '#fffaf0', coat: '#c8361f', back: <path d="M32 18C28 4 36 0 42 6c0-8 12-10 14 0 6-6 14-2 12 12z" fill="#e8402f" {...line} />, face: <g>{eyes(32)}<path d="m42 43 20 0-10 13z" fill="#f7b21b" {...line} /><path d="M45 57c-3 10 14 10 12 0l-5-2z" fill="#e8402f" {...line} /></g> },
  cat: { fur: '#f08a2c', coat: '#2f5be0', back: pointEars('#f08a2c', '#ffd1b0'), face: <g><path d="M44 15h4v11h-4zM52 15h4v14h-4zM60 15h4v11h-4z" fill="#a84f0c" />{eyes()}{muzzle('#fff0dd', '#d8607c')}<path d="M30 50H14M30 56l-15 4M74 50h16M74 56l15 4" {...line} strokeWidth="2" /></g> },
  frog: { fur: '#5cab3d', coat: '#f7b21b', back: <g><circle cx="35" cy="15" r="12" fill="#5cab3d" {...line} /><circle cx="69" cy="15" r="12" fill="#5cab3d" {...line} /></g>, face: <g>{eyes(16, 35, 69, 7)}<path d="M32 44c10 12 30 12 40 0" fill="none" {...line} /></g> },
  cow: { fur: '#fffaf0', coat: '#8a35a8', back: <path d="M32 15C20 14 18 6 22 0c4 6 10 6 18 12zM72 15c12-1 14-9 10-15-4 6-10 6-18 12zM22 30 6 30c0 12 10 12 16 8zM82 30h16c0 12-10 12-16 8z" fill="#fff3c9" {...line} />, face: <g><path d="M60 15h16c4 0 5 3 5 6v20c-14 2-22-10-21-26z" fill={INK} />{eyes(32)}<rect x="32" y="43" width="40" height="20" rx="9" fill="#f7a3b4" {...line} /><circle cx="44" cy="51" r="3" fill={INK} /><circle cx="60" cy="51" r="3" fill={INK} /></g> },
  horse: { fur: '#b86c37', coat: '#2f8f5b', back: pointEars('#b86c37', '#f1c9a2'), face: <g><path d="M42 2c12-4 20 2 20 12l-4 16-8-6-6 6z" fill="#4c2814" {...line} />{eyes(36, 36, 68)}<rect x="33" y="43" width="38" height="21" rx="9" fill="#f1c9a2" {...line} /><circle cx="44" cy="51" r="2.8" fill={INK} /><circle cx="60" cy="51" r="2.8" fill={INK} /></g> },
  rabbit: { fur: '#e9e2ee', coat: '#e8402f', back: <g><rect x="28" y="-22" width="17" height="46" rx="8" fill="#e9e2ee" {...line} /><rect x="59" y="-22" width="17" height="46" rx="8" fill="#e9e2ee" {...line} /><path d="M36-12v24M68-12v24" stroke="#f79ab0" strokeWidth="6" strokeLinecap="round" /></g>, face: <g>{eyes()}<path d="M46 47h12l-6 6z" fill="#d8607c" /><path d="M46 57h12v8H46z" fill="#fff" {...line} strokeWidth="2" /></g> },
  fox: { fur: '#ec6a26', coat: '#26708c', back: pointEars('#ec6a26', INK), face: <g><path d="M24 44 40 40l12 12 12-12 16 4v14c0 4-3 6-6 6H30c-3 0-6-2-6-6z" fill="#fffaf0" />{eyes()}<path d="M45 48h14l-7 8z" fill={INK} /></g> },
  mouse: { fur: '#b9b3c4', coat: '#f7b21b', back: roundEars('#b9b3c4', '#f7a3c4', 17), face: <g>{eyes()}<circle cx="52" cy="50" r="5" fill="#d8607c" {...line} strokeWidth="2" /><path d="M44 54 28 52M44 57l-15 5M60 54l16-2M60 57l15 5" {...line} strokeWidth="2" /></g> },
  owl: { fur: '#76543f', coat: '#8a35a8', back: pointEars('#76543f', '#c69a72'), face: <g>{eyes(36, 39, 65, 12)}<path d="m46 46 12 0-6 11z" fill="#f7b21b" {...line} /></g> },
  sheep: { fur: '#5b4a57', coat: '#2f5be0', back: <g fill="#fffaf0" {...line}><path d="M22 34C8 34 10 20 20 20c-4-12 10-18 16-10 4-12 20-12 26-2 10-8 24 2 20 12 12 2 10 16 0 16z" /></g>, face: <g><path d="M24 24c-2-8 8-12 13-6 4-8 14-8 18-1 6-6 18-3 24 6-2 7-12 8-16 3-5 5-13 5-17 0-7 6-18 5-22-2z" fill="#fffaf0" {...line} />{eyes(40)}<path d="M47 52h10l-5 5z" fill="#f79ab0" /></g> },
  dog: { fur: '#e6bd84', coat: '#e8402f', back: null, face: <g><path d="M26 14C8 12 6 32 12 46c10 0 14-8 16-18zM78 14c18-2 20 18 14 32-10 0-14-8-16-18z" fill="#8a5130" {...line} />{eyes()}{muzzle('#fff3e0')}<path d="M48 61h9v7c0 5-9 5-9 0z" fill="#f2607c" {...line} strokeWidth="2" /></g> },
}

const wood = '#c9752d'
const brass = '#f7c437'
const INSTRUMENTS = {
  fiddle: <g transform="rotate(-38 72 88)"><path d="M58 88c0-10 9-12 14-6 6-6 18-4 18 6s-12 12-18 6c-5 6-14 4-14-6z" fill={wood} {...line} /><path d="M88 86h26v4H88z" fill={INK} /><path d="M48 76l62 26" {...line} stroke="#fff3c9" /><path d="M66 88h20" {...line} strokeWidth="1.5" /></g>,
  banjo: <g transform="rotate(-22 60 92)"><path d="M66 88h48v7H66z" fill={wood} {...line} /><circle cx="55" cy="92" r="19" fill={brass} {...line} /><circle cx="55" cy="92" r="13" fill="#fffaf0" {...line} strokeWidth="2" /><path d="M46 91h62M46 94h62" {...line} strokeWidth="1" /></g>,
  'double bass': <g><path d="M87 6h8v60h-8z" fill={INK} /><path d="M78 62c-6 14 2 16 0 22-12 14-4 34 13 34s25-20 13-34c-2-6 6-8 0-22-6-8-20-8-26 0z" fill={wood} {...line} /><path d="M89 40v62M93 40v62" stroke="#fff3c9" strokeWidth="1.5" /></g>,
  washboard: <g><rect x="34" y="72" width="38" height="44" rx="3" fill={wood} {...line} /><path d="M40 80h26M40 87h26M40 94h26M40 101h26M40 108h26" stroke="#e9e9f2" strokeWidth="4" /></g>,
  jug: <g><path d="M72 66h14v10c16 6 16 42 4 42H66c-12 0-12-36 6-42z" fill="#b5653a" {...line} /><path d="M68 98h24" stroke="#fff3c9" strokeWidth="6" /></g>,
  spoons: <g {...line} fill="#dfe3ee"><ellipse cx="78" cy="78" rx="9" ry="12" transform="rotate(30 78 78)" /><ellipse cx="92" cy="86" rx="9" ry="12" transform="rotate(30 92 86)" /><path d="m72 88-16 24M86 97l-12 18" strokeWidth="5" stroke="#aeb3c4" /></g>,
  accordion: <g {...line}><path d="M18 76h22v36H18zM74 76h22v36H74z" fill="#e8402f" /><path d="M40 80l6-4 6 4 5-4 6 4 6-4 5 4v28l-5 4-6-4-6 4-5-4-6 4-6-4z" fill="#fff3c9" /><path d="M46 78v32M52 80v28M57 78v32M63 80v28M69 78v32" strokeWidth="1.5" /><path d="M24 84h9M24 92h9M24 100h9" stroke="#fff" /></g>,
  harmonica: <g {...line}><rect x="26" y="54" width="52" height="17" rx="5" fill="#dfe3ee" /><path d="M32 63h40" stroke={INK} strokeWidth="5" strokeDasharray="4 5" strokeLinecap="butt" /></g>,
  cowbell: <g {...line}><path d="M76 74h20l9 34H67z" fill={brass} /><circle cx="86" cy="111" r="5" fill={INK} /><path d="M80 74c0-10 12-10 12 0" fill="none" /></g>,
  tuba: <g {...line}><path d="M62 24h50c-14 8-16 24-16 40v26c0 26-52 26-52 0V78h12v12c0 10 22 10 22 0V64c0-16-2-32-16-40z" fill={brass} /><path d="M58 84h26M58 92h26" stroke={INK} strokeWidth="2" /></g>,
  drum: <g {...line}><path d="M22 84h62v26c-10 8-52 8-62 0z" fill="#2f5be0" /><ellipse cx="53" cy="84" rx="31" ry="9" fill="#fffaf0" /><path d="m26 92 10 20 11-18 10 20 11-20 10 16" fill="none" stroke="#f7b21b" /><path d="M20 66l26 16M88 66 62 82" stroke={wood} strokeWidth="4.5" /></g>,
  mandolin: <g transform="rotate(-28 60 94)"><path d="M68 90h46v7H68z" fill={INK} /><path d="M32 93c0-18 26-22 42-3v7c-16 18-42 14-42-4z" fill="#e39a3b" {...line} /><circle cx="56" cy="93" r="6" fill={INK} /></g>,
  triangle: <g {...line} fill="none"><path d="M84 66v10" stroke="#fff3c9" strokeWidth="2" /><path d="M94 108H62l22-34 22 34" stroke={INK} strokeWidth="9" /><path d="M94 108H62l22-34 22 34" stroke="#e9ecf5" strokeWidth="4.5" /><path d="m72 116-18-14" stroke="#e9ecf5" strokeWidth="4" /></g>,
  'musical saw': <g {...line}><path d="M44 108 98 64l12 12-50 42z" fill="#dfe3ee" /><path d="m60 118 5-6 4 0 3-6h5l3-6h5l3-6h5l3-6h5l3-6" strokeWidth="2" fill="none" /><path d="m46 98 18 20c-10 6-24-2-24-12z" fill={wood} /></g>,
  piano: <g {...line}><rect x="14" y="80" width="78" height="36" rx="3" fill="#7c3a1c" /><path d="M18 88h70v14H18z" fill="#fffaf0" /><path d="M28 88v14M38 88v14M48 88v14M58 88v14M68 88v14M78 88v14" strokeWidth="1.5" /><path d="M28 88v7M38 88v7M58 88v7M68 88v7" strokeWidth="5" strokeLinecap="butt" /></g>,
  whistle: <g {...line}><path d="m44 64 46 20-4 8-46-20z" fill="#dfe3ee" /><path d="m58 74 1 0M68 78l1 0M78 82l1 0" strokeWidth="5" /></g>,
}

export const Musician = memo(function Musician({ id, plays }) {
  const { fur, coat, back, face } = ANIMALS[id]
  return (
    <svg className="musician" viewBox="-2 -24 124 146" aria-hidden="true">
      <path d="M18 120V86c0-14 10-20 20-20h28c10 0 20 6 20 20v34z" fill={coat} {...line} />
      <path d="m52 78-14-8v17zM52 78l14-8v17z" fill="#fff3c9" {...line} strokeWidth="2.5" />
      {back}
      <rect x="22" y="14" width="60" height="52" rx="7" fill={fur} {...line} />
      {face}
      {INSTRUMENTS[plays]}
    </svg>
  )
})

export function Caller() {
  return (
    <svg className="caller" viewBox="0 0 120 120" aria-hidden="true">
      <g {...line}>
        <path d="M22 120V92c0-10 8-16 18-16h36c10 0 18 6 18 16v28z" fill="#2f8f5b" />
        <rect x="26" y="30" width="64" height="54" rx="7" fill="#f5c79c" />
        <path d="M34 26C34 8 40 2 47 2c5 0 7 4 11 4s6-4 11-4c7 0 13 6 13 24z" fill="#fff3c9" />
        <path d="M6 18c6 8 18 10 52 10s46-2 52-10c2 12-8 20-22 20H28C14 38 4 30 6 18z" fill="#fff3c9" />
        <path d="M34 20h48v7H34z" fill="#e8402f" />
      </g>
      {eyes(48, 46, 70, 6)}
      <path d="M58 58c-6-6-20-4-24 6 10 4 20 2 24-3 4 5 14 7 24 3-4-10-18-12-24-6z" fill="#7c3a1c" {...line} strokeWidth="2" />
      <path className="caller-mouth" d="M48 66h20c0 14-20 14-20 0z" fill="#8c1420" {...line} strokeWidth="2.5" />
      <path d="m58 92-14-8v17zM58 92l14-8v17z" fill="#e8402f" {...line} />
    </svg>
  )
}
