// Bleeps. Everything is a square wave, obviously, apart from the noise.
let ctx
let out
let noise
let settings = { sound: true, music: false }
const last = {}
let recent = 0

function ready() {
  if (!ctx) {
    const Context = window.AudioContext || window.webkitAudioContext
    if (!Context) return false
    ctx = new Context()
    out = ctx.createDynamicsCompressor()
    const volume = ctx.createGain()
    volume.gain.value = 0.5
    out.connect(volume).connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return true
}

function beep(from, to, length, volume, delay = 0) {
  const at = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + length)
}

function crunch(cutoff, length, volume) {
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = noise
  filter.type = 'lowpass'
  filter.frequency.value = cutoff
  gain.gain.setValueAtTime(volume, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length)
  source.connect(filter).connect(gain).connect(out)
  source.start(0, Math.random() * 0.2, length)
}

const tune = (notes, step, volume) => notes.forEach((n, i) => beep(n, n, step * 1.4, volume, i * step))

// name: [seconds before it can play again, whether it's one of the squad's, sound]
const SOUNDS = {
  bonk: [0.12, true, () => beep(170 + Math.random() * 60, 70, 0.06, 0.05)],
  pew: [0.1, true, () => beep(900 + Math.random() * 300, 220, 0.08, 0.025)],
  boom: [0.25, true, () => crunch(500, 0.22, 0.16)],
  zap: [0.14, true, () => beep(1500, 1100 + Math.random() * 900, 0.05, 0.016)],
  poke: [0.03, false, () => beep(420 + Math.random() * 80, 180, 0.05, 0.08)],
  crit: [0.05, false, () => tune([520, 780, 1040], 0.035, 0.08)],
  broken: [0.25, false, () => { crunch(900, 0.35, 0.3); tune([262, 330, 392], 0.06, 0.06) }],
  king: [0.5, false, () => { crunch(700, 0.6, 0.4); tune([262, 330, 392, 523, 392, 523, 659], 0.08, 0.07) }],
  buy: [0.05, false, () => tune([440, 660], 0.045, 0.06)],
  upgrade: [0.05, false, () => tune([440, 554, 659, 880], 0.05, 0.06)],
  shiny: [0.1, false, () => tune([784, 988, 1175, 1568], 0.05, 0.06)],
  achievement: [0.4, false, () => tune([659, 784, 1047], 0.08, 0.06)],
  hype: [0.5, false, () => tune([330, 330, 392, 440, 523, 659], 0.06, 0.08)],
  reset: [0.5, false, () => tune([880, 659, 523, 440, 330, 262, 196, 262], 0.08, 0.08)],
}

export function play(name) {
  if (!settings.sound || document.hidden || !ctx) return
  const [gap, squad, sound] = SOUNDS[name]
  const now = ctx.currentTime
  if (now - (last[name] ?? -9) < gap) return
  // However big the squad gets, it only makes so much noise.
  if (squad) {
    if (now - recent < 0.05) return
    recent = now
  }
  last[name] = now
  sound()
}

// A small loop, two voices.
const BASS = [131, 131, 196, 131, 110, 110, 165, 110, 87, 87, 131, 87, 98, 98, 147, 98]
const LEAD = [523, 0, 392, 330, 0, 392, 440, 0, 523, 0, 440, 349, 0, 440, 392, 0, 523, 587, 659, 0, 523, 0, 440, 0, 349, 440, 523, 0, 494, 0, 392, 0]
let step = 0
let timer
function bar() {
  if (ctx.state !== 'running') return
  const low = BASS[Math.floor(step / 2) % BASS.length]
  if (step % 2 === 0) beep(low, low, 0.12, 0.022)
  const high = LEAD[step % LEAD.length]
  if (high && Math.floor(step / 32) % 4) beep(high, high, 0.09, 0.012)
  step++
}

// Call from a tap or key press: browsers don't allow sound before one.
export function configure(next) {
  settings = next
  if (!settings.sound && !settings.music) return stopMusic()
  if (!ready()) return
  if (settings.music && !timer) timer = setInterval(bar, 150)
  if (!settings.music) stopMusic()
}
function stopMusic() {
  clearInterval(timer)
  timer = undefined
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {})
  })
}
