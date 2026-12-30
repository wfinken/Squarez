// All sound is synthesised. The tune starts as claps and stomps, and each
// musician you hire adds their own part.
let ctx
let master
let musicBus
let soundBus
let noise
let timer
let step = 0
let nextTime = 0
let options = { music: true, sound: true }
let players = []

const BPM = 118
const STEP = 60 / BPM / 4 // sixteenth notes
export const BEAT_MS = 60000 / BPM

const hz = (note) => 440 * 2 ** ((note - 69) / 12)
// Eight bars in G: chord roots as MIDI notes.
const CHORDS = [43, 43, 48, 43, 43, 43, 50, 43]
const TUNE = [
  [71, 74, 79, 74, 71, 74, 67, 69], [71, 74, 79, 78, 79, 81, 83, 79],
  [76, 79, 84, 79, 76, 79, 72, 74], [71, 74, 79, 74, 71, 69, 67, 62],
  [71, 74, 79, 74, 71, 74, 67, 69], [71, 74, 79, 78, 79, 81, 83, 86],
  [81, 78, 74, 78, 81, 78, 74, 72], [71, 69, 67, 66, 67, 62, 67, 67],
]

function envelope(gain, at, peak, length, attack = 0.005) {
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.linearRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
}

function tone(bus, at, note, { type = 'triangle', peak = 0.1, length = 0.2, attack, cutoff, bend = 0, vibrato = 0 }) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz(note + bend), at)
  if (bend) osc.frequency.exponentialRampToValueAtTime(hz(note), at + Math.min(0.12, length))
  if (vibrato) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = 6
    depth.gain.value = vibrato
    lfo.connect(depth).connect(osc.detune)
    lfo.start(at)
    lfo.stop(at + length)
  }
  envelope(gain, at, peak, length, attack)
  if (cutoff) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    osc.connect(filter).connect(gain)
  } else osc.connect(gain)
  gain.connect(bus)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

function hiss(bus, at, { cutoff = 2000, type = 'bandpass', q = 1, peak = 0.1, length = 0.08 }) {
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = noise
  filter.type = type
  filter.frequency.value = cutoff
  filter.Q.value = q
  envelope(gain, at, peak, length, 0.002)
  source.connect(filter).connect(gain).connect(bus)
  source.start(at, Math.random() * 0.5, length + 0.05)
}

const chordNotes = (root) => [root + 24, root + 28, root + 31]

// Each part gets the time, the step in the bar (0 to 15), the bar and its root.
const PARTS = {
  goose(t, s, bar) {
    if (s % 2 === 0) tone(musicBus, t, TUNE[bar][s / 2], { type: 'sawtooth', peak: 0.05, length: STEP * 2.4, attack: 0.025, cutoff: 2600, vibrato: 12 })
  },
  goat(t, s, bar, root) {
    const roll = [0, 2, 1, 2, 0, 2, 1, 2]
    tone(musicBus, t, chordNotes(root)[roll[s % 8]] + (s % 8 === 3 ? 12 : 0), { peak: 0.06, length: 0.16, cutoff: 3400 })
  },
  bear(t, s, bar, root) {
    if (s % 8 === 0) tone(musicBus, t, root - (s ? 5 : 0), { peak: 0.24, length: 0.36, cutoff: 600 })
  },
  raccoon(t, s) {
    hiss(musicBus, t, { cutoff: 5200, q: 2, peak: s % 4 === 2 ? 0.07 : 0.025, length: 0.05 })
  },
  pig(t, s, bar, root) {
    if (s % 8 === 0 || s === 6) tone(musicBus, t, root + (s === 6 ? 7 : 0), { type: 'sawtooth', peak: 0.13, length: 0.2, attack: 0.03, cutoff: 420, bend: -3 })
  },
  rooster(t, s) {
    if ([2, 3, 6, 10, 11, 14].includes(s)) hiss(musicBus, t, { cutoff: 3100, q: 9, peak: 0.16, length: 0.04 })
  },
  cat(t, s, bar, root) {
    if (s % 8 === 4) for (const n of chordNotes(root)) tone(musicBus, t, n, { type: 'square', peak: 0.018, length: 0.26, attack: 0.04, cutoff: 1900 })
  },
  frog(t, s, bar, root) {
    if (bar % 2 && (s === 0 || s === 6)) for (const n of [root + 31, root + 36]) tone(musicBus, t, n, { type: 'square', peak: 0.022, length: 0.55, attack: 0.05, cutoff: 2400, bend: -1, vibrato: 25 })
  },
  cow(t, s) {
    if (s % 8 === 0) {
      tone(musicBus, t, 79.5, { type: 'square', peak: 0.035, length: 0.13, cutoff: 3000 })
      tone(musicBus, t, 86, { type: 'square', peak: 0.025, length: 0.1, cutoff: 3000 })
    }
  },
  horse(t, s, bar, root) {
    if (s === 0 || s === 8 || s === 14) tone(musicBus, t, root - (s === 8 ? 5 : 0), { type: 'sawtooth', peak: 0.14, length: 0.26, attack: 0.03, cutoff: 520 })
  },
  rabbit(t, s) {
    if (s % 4 === 0) tone(musicBus, t, 40, { type: 'sine', peak: 0.3, length: 0.16, bend: 14 })
    else if (s % 2 === 0 || s === 15) hiss(musicBus, t, { cutoff: 1800, type: 'highpass', peak: 0.05, length: 0.07 })
  },
  fox(t, s, bar, root) {
    if (s % 8 === 4) chordNotes(root).forEach((n, i) => tone(musicBus, t + i * 0.012, n + 12, { type: 'sawtooth', peak: 0.03, length: 0.12, cutoff: 3600 }))
  },
  mouse(t, s) {
    if (s === 4 || s === 12) tone(musicBus, t, 100, { type: 'sine', peak: 0.035, length: 0.7 })
  },
  owl(t, s, bar, root) {
    if (s === 0) tone(musicBus, t, root + 36, { type: 'sine', peak: 0.05, length: STEP * 15, attack: 0.25, bend: -2, vibrato: 30 })
  },
  sheep(t, s, bar, root) {
    if (s % 8 === 0) tone(musicBus, t, root + 12, { peak: 0.08, length: 0.2 })
    if (s % 4 === 2) for (const n of chordNotes(root)) tone(musicBus, t, n, { peak: 0.035, length: 0.15 })
  },
  dog(t, s, bar) {
    if (bar % 4 >= 2 && s % 4 === 0) tone(musicBus, t, TUNE[bar][s / 2] + 12, { type: 'sine', peak: 0.035, length: STEP * 3, attack: 0.03, vibrato: 18 })
  },
}

function schedule() {
  // A sleeping tab leaves the clock behind; skip ahead rather than catch up.
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05
  while (nextTime < ctx.currentTime + 0.18) {
    const s = step % 16
    const bar = Math.floor(step / 16) % 8
    const swing = s % 2 ? STEP * 0.14 : 0
    const at = nextTime + swing
    if (s % 8 === 0) tone(musicBus, at, 34, { type: 'sine', peak: 0.32, length: 0.14, bend: 12 })
    if (s % 8 === 4) hiss(musicBus, at, { cutoff: 1500, q: 0.8, peak: 0.16, length: 0.1 })
    if (!players.length && s % 4 === 0) tone(musicBus, at, CHORDS[bar] + (s % 8 ? 7 : 0) + 12, { peak: 0.06, length: 0.2 })
    for (const id of players) PARTS[id]?.(at, s, bar, CHORDS[bar])
    step++
    nextTime += STEP
  }
}

function start() {
  if (!ctx) {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return false
    ctx = new Context()
    master = ctx.createDynamicsCompressor()
    master.connect(ctx.destination)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0.55
    musicBus.connect(master)
    soundBus = ctx.createGain()
    soundBus.gain.value = 0.8
    soundBus.connect(master)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return true
}

// Browsers only allow sound after a tap or key press, so call this from one.
export function configure(next) {
  options = { ...options, ...next }
  if ((options.music || options.sound) && !document.hidden) start()
  updateMusic()
}

export function setBand(ids) {
  players = ids
}

function updateMusic() {
  const on = ctx && options.music && !document.hidden
  if (on && !timer) {
    step = 0
    timer = setInterval(schedule, 40)
  } else if (!on && timer) {
    clearInterval(timer)
    timer = undefined
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend().catch(() => {})
    else ctx.resume().catch(() => {})
    updateMusic()
  })
}

const SOUNDS = {
  place(t) {
    tone(soundBus, t, 45, { type: 'sine', peak: 0.35, length: 0.1, bend: 10 })
    hiss(soundBus, t, { cutoff: 900, peak: 0.12, length: 0.05 })
  },
  select(t) {
    tone(soundBus, t, 74, { peak: 0.07, length: 0.07 })
  },
  swap(t) {
    ;[62, 67, 71, 67].forEach((n, i) => tone(soundBus, t + i * 0.06, n, { peak: 0.12, length: 0.12 }))
  },
  hire(t) {
    ;[67, 71, 74, 79].forEach((n, i) => tone(soundBus, t + i * 0.08, n, { peak: 0.14, length: 0.3 }))
  },
  squares(t, { squares = 1, streak = 0 }) {
    const notes = [67, 71, 74, 79, 83, 86, 91]
    const count = Math.min(notes.length, 3 + squares)
    for (let i = 0; i < count; i++) {
      tone(soundBus, t + i * 0.07, notes[i] + Math.min(streak, 6), { type: 'sawtooth', peak: 0.08, length: 0.22, attack: 0.015, cutoff: 3200 })
    }
    for (let i = 0; i < Math.min(12, 3 + squares * 2); i++) {
      hiss(soundBus, t + 0.25 + Math.random() * 0.5, { cutoff: 1100 + Math.random() * 900, peak: 0.08, length: 0.06 })
    }
  },
  cleared(t) {
    ;[67, 67, 74, 71, 79].forEach((n, i) => {
      tone(soundBus, t + i * 0.12, n, { type: 'sawtooth', peak: 0.12, length: 0.3, cutoff: 2800 })
      tone(soundBus, t + i * 0.12, n - 12, { peak: 0.1, length: 0.3 })
    })
    for (let i = 0; i < 40; i++) hiss(soundBus, t + 0.5 + Math.random() * 1.3, { cutoff: 1000 + Math.random() * 1200, peak: 0.06, length: 0.06 })
  },
  over(t) {
    ;[67, 66, 65, 60].forEach((n, i) => tone(soundBus, t + i * 0.26, n, { type: 'sawtooth', peak: 0.12, length: i === 3 ? 0.9 : 0.28, cutoff: 1500, vibrato: 20 }))
  },
}

export function play(name, detail = {}) {
  if (!options.sound || document.hidden || !start()) return
  SOUNDS[name](ctx.currentTime + 0.01, detail)
}
