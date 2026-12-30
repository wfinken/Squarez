// Draws the fight on a small canvas, one square pixel at a time. It only shows
// what the engine has worked out: hits here chip off however many pixels it
// takes to match the target's real health.
import { SHOUTS } from '../data/chatter.js'
import { CONFIG } from '../data/config.js'
import { UNITS } from '../data/units.js'
import { play } from './audio.js'
import { levelInfo } from './engine.js'
import { format } from './format.js'
import { PROPS, SIZE, drawTarget, eachTextPixel, parseArt, textWidth } from './sprites.js'

const rand = (a, b) => a + Math.random() * (b - a)
const choose = (list) => list[Math.floor(Math.random() * list.length)]
// The most of each kind to draw. The rest are on their break.
const CROWD = { melee: 14, carry: 10, shoot: 12, lob: 5, beam: 9, bomb: 6, orbit: 4 }

export class Scene {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.art = {}
    for (const unit of UNITS) this.art[unit.id] = unit.art.map(parseArt)
    for (const [id, rows] of Object.entries(PROPS)) this.art[id] = [parseArt(rows)]
    this.guys = []
    this.shots = []
    this.bits = []
    this.beams = []
    this.words = []
    this.time = 0
    this.shake = 0
    this.level = -1
    this.shiny = null
    this.shinyIn = rand(30, 60)
    this.settings = { shouts: true, shake: true }
    this.setPalette({ bg: '#000', fg: '#fff', accent: '#888' })
    this.resize()
  }

  setPalette(palette) {
    this.colours = [null, palette.fg, palette.accent, palette.bg]
    this.sprites = new Map()
    this.paintTarget()
  }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    const w = Math.max(1, Math.round(box.width * ratio))
    const h = Math.max(1, Math.round(box.height * ratio))
    // Whole device pixels only, so every square stays square.
    this.scale = Math.max(1, Math.floor(Math.min(w / 190, h / 122)))
    this.w = Math.ceil(w / this.scale)
    this.h = Math.ceil(h / this.scale)
    this.canvas.width = this.w
    this.canvas.height = this.h
    this.canvas.style.setProperty('--w', `${(this.w * this.scale) / ratio}px`)
    this.canvas.style.setProperty('--h', `${(this.h * this.scale) / ratio}px`)
    this.css = this.scale / ratio
    this.ground = this.h - 20
    this.tx = Math.min(Math.round(this.w * 0.62), this.w - 82)
    this.ceiling = Math.min(Math.round(100 / this.css), this.ground - SIZE - 12) // flyers stay below the text
    this.pile = new Float32Array(this.w)
    this.stars = Array.from({ length: 34 }, () => [Math.floor(rand(0, this.w)), Math.floor(rand(34, Math.max(40, this.ground - 12))), Math.random() < 0.2])
    this.guys = []
  }

  sprite(id, frame = 0) {
    const key = `${id}/${frame}`
    let image = this.sprites.get(key)
    if (!image) {
      const art = this.art[id][frame]
      image = document.createElement('canvas')
      image.width = art.w + 2
      image.height = art.h + 1
      const ctx = image.getContext('2d')
      // An outline in the background colour, so a crowd doesn't turn to mush.
      ctx.fillStyle = this.colours[3]
      art.pixels.forEach((c, i) => {
        const x = i % art.w
        const y = Math.floor(i / art.w)
        if (c) ctx.fillRect(x, y + 1, 3, 1)
        if (c) ctx.fillRect(x + 1, y, 1, 2)
      })
      ctx.translate(1, 1)
      this.plot(ctx, art)
      this.sprites.set(key, image)
    }
    return image
  }

  plot(ctx, { w, pixels }) {
    pixels.forEach((c, i) => {
      if (!c) return
      ctx.fillStyle = this.colours[c]
      ctx.fillRect(i % w, Math.floor(i / w), 1, 1)
    })
  }

  // ---- The target ----
  newTarget(level) {
    const info = levelInfo(level)
    this.level = level
    this.info = info
    const art = drawTarget(info.target, { king: info.king, wide: info.rank?.name.startsWith('Wide') })
    // Holes are the same colour as the sky, so they count as already gone.
    art.pixels = art.pixels.map((c) => (c === 3 ? 0 : c))
    this.target = art
    this.total = this.left = art.pixels.reduce((n, c) => n + (c ? 1 : 0), 0)
    this.drop = 1
    this.paintTarget()
  }

  paintTarget() {
    if (!this.target) return
    this.targetImage = document.createElement('canvas')
    this.targetImage.width = this.target.w
    this.targetImage.height = this.target.h
    this.plot(this.targetImage.getContext('2d'), this.target)
  }

  get top() {
    return this.ground - SIZE + 1
  }

  solid(x, y) {
    const { w, h, pixels } = this.target
    return x >= 0 && y >= 0 && x < w && y < h && pixels[y * w + x] > 0
  }

  // Somewhere on the target worth aiming at, in scene coordinates.
  aim(fromTop = false) {
    const { w, h } = this.target
    for (let tries = 0; tries < 24; tries++) {
      if (fromTop) {
        const x = Math.floor(Math.random() * w)
        for (let y = 0; y < h; y++) if (this.solid(x, y)) return [this.tx + x, this.top + y]
      } else {
        const y = Math.floor(Math.random() * h)
        for (let x = 0; x < w; x++) if (this.solid(x, y)) return [this.tx + x, this.top + y]
      }
    }
    return [this.tx + w / 2, this.top + h / 2]
  }

  // Knocks out the nearest pixel to a point, and sends it flying.
  chip(px, py, quiet) {
    const { w, h, pixels } = this.target
    const cx = Math.round(px - this.tx)
    const cy = Math.round(py - this.top)
    let found = -1
    for (let r = 0; r < 60 && found < 0; r += r < 6 ? 1 : 4) {
      for (let i = 0; i < 6 + r * 2; i++) {
        const x = cx + Math.round(rand(-r, r))
        const y = cy + Math.round(rand(-r, r))
        if (this.solid(x, y)) {
          found = y * w + x
          break
        }
      }
    }
    if (found < 0) found = pixels.findIndex((c) => c)
    if (found < 0) return
    const x = found % w
    const y = Math.floor(found / w)
    if (!quiet && this.bits.length < 500) this.fling(this.tx + x, this.top + y, pixels[found])
    pixels[found] = 0
    this.left--
    this.targetImage.getContext('2d').clearRect(x, y, 1, 1)
    if (this.left > h * 4 && Math.random() < 0.02) this.shake = Math.max(this.shake, 1)
  }

  fling(x, y, colour, push = 1) {
    this.bits.push({ x, y, vx: rand(-55, 14) * push, vy: rand(-80, -10) * push, colour })
  }

  hit(x, y, sound) {
    this.impacts.push([x, y])
    if (sound) play(sound)
  }

  // The engine says a target broke: blow up whatever is left of it.
  burst(big) {
    if (!this.target) return
    const { w, pixels } = this.target
    pixels.forEach((c, i) => {
      if (c && this.bits.length < 700) this.fling(this.tx + (i % w), this.top + Math.floor(i / w), c, 1.6)
    })
    for (let i = 0; i < (big ? 90 : 30); i++) this.fling(this.tx + rand(0, w), this.top + rand(0, SIZE), i % 3 ? 1 : 2, big ? 2.4 : 1.6)
    this.shake = big ? 7 : 3
    play(big ? 'king' : 'broken')
  }

  say(x, y, text, options = {}) {
    if (this.words.length > 14) this.words.shift()
    this.words.push({ x, y, text, life: 1, age: 0, ...options })
  }

  // Your poke. Returns true if it landed on a gold square.
  touch(clientX, clientY) {
    const box = this.canvas.getBoundingClientRect()
    const x = (clientX - box.left) / this.css
    const y = (clientY - box.top) / this.css
    this.finger = { x, y, age: 0 }
    const s = this.shiny
    if (s && Math.abs(x - s.x) < 14 && Math.abs(y - s.y) < 12) {
      for (let i = 0; i < 30; i++) this.fling(s.x, s.y, 2, 1.4)
      this.shiny = null
      return true
    }
    return false
  }
  // Keyboard pokes, and pokes that miss, go somewhere sensible.
  pokeAt() {
    const f = this.finger
    if (f && f.age < 0.05 && this.target && this.solid(Math.round(f.x - this.tx), Math.round(f.y - this.top))) return [f.x, f.y]
    return this.aim()
  }
  showPoke(result) {
    const [x, y] = this.pokeAt()
    if (!this.finger || this.finger.age > 0.05) this.finger = { x, y, age: 0 }
    this.hit(x, y, result.crit ? 'crit' : 'poke')
    if (result.damage) this.say(x + rand(-6, 6), y - 6, (result.crit ? '!' : '') + format(result.damage), { colour: result.crit ? 2 : 1, rise: true })
    if (result.crit) this.shake = Math.max(this.shake, 2)
  }

  // ---- The squad ----
  recruit(game) {
    for (const unit of UNITS) {
      const want = Math.min(game.run.units[unit.id] ?? 0, unit.id === 'hole' ? 4 : unit.id === 'forklift' ? 6 : CROWD[unit.move])
      const have = this.guys.filter((g) => g.unit === unit)
      for (let i = have.length; i < want; i++) this.guys.push(this.newGuy(unit, i))
      if (have.length > want) {
        const gone = new Set(have.slice(want))
        this.guys = this.guys.filter((g) => !gone.has(g))
      }
    }
    if (this.guys.length !== this.sorted) {
      this.guys.sort((a, b) => a.row - b.row)
      this.sorted = this.guys.length
    }
  }

  newGuy(unit, i) {
    const row = unit.move === 'lob' || unit.id === 'mech' ? rand(1, 7) : rand(2, 15)
    const space = this.tx - 34
    const spots = { shoot: rand(0.3, 1), beam: rand(0.15, 0.85), lob: 0.1 + ((i * 0.21) % 0.7), melee: rand(0, 0.8), carry: 0 }
    return {
      unit, row, x: 20 + space * (spots[unit.move] ?? 0.5), home: 20 + space * (spots[unit.move] ?? 0.5),
      up: 0, vx: 0, vy: 0, wait: rand(0, 1.5), phase: Math.random() * 9, state: 'go', load: false, kick: 0, slot: i,
    }
  }

  step(guy, dt, game, speed) {
    const { unit } = guy
    const art = this.art[unit.id][0]
    const every = 1 / Math.min(4, unit.rate * speed)
    guy.wait -= dt
    guy.kick = Math.max(0, guy.kick - dt * 14)

    if (unit.move === 'melee') {
      const edge = this.edge(guy)
      if (guy.state === 'go') {
        guy.x += dt * (48 + guy.phase * 5) * Math.min(2.2, speed)
        if (guy.x + art.w >= edge) {
          guy.x = edge - art.w
          this.hit(edge + 1, this.ground - rand(1, 26), 'bonk')
          guy.state = 'back'
          guy.vx = -rand(26, 70)
          guy.vy = rand(35, 75)
        }
      } else {
        guy.x += guy.vx * dt
        guy.up += guy.vy * dt
        guy.vy -= 260 * dt
        if (guy.up <= 0) {
          guy.up = 0
          guy.state = 'go'
        }
        if (guy.x < 14) guy.x = 14
      }
    } else if (unit.move === 'carry') {
      const foot = this.tx - 14 + (guy.phase * 5) % 26
      const pace = dt * (34 + guy.phase * 2) * Math.min(2.4, speed)
      if (guy.load || guy.state === 'back') {
        guy.x -= pace
        if (guy.x <= 8) {
          guy.load = false
          guy.state = 'go'
        }
      } else {
        guy.x += pace
        if (guy.x >= foot) {
          guy.load = this.volume > 0
          guy.state = 'back'
          if (guy.load) this.scoop(Math.round(guy.x))
        }
      }
    } else if (guy.wait <= 0) {
      guy.wait = every * rand(0.8, 1.2)
      if (this.drop > 0) return
      guy.kick = 1
      if (unit.move === 'shoot') {
        const [x, y] = this.aim()
        const from = this.feet(guy) - art.h / 2
        const angle = Math.atan2(y - from, x - guy.x - art.w)
        this.shots.push({ id: unit.shot, x: guy.x + art.w, y: from, vx: Math.cos(angle) * 190, vy: Math.sin(angle) * 190, gravity: 0, goal: [x, y], life: Math.hypot(x - guy.x - art.w, y - from) / 190 })
        play('pew')
      } else if (unit.move === 'lob' || unit.move === 'bomb') {
        const [x, y] = this.aim(true)
        const sx = unit.move === 'bomb' ? guy.x + 4 : guy.x + art.w
        const sy = unit.move === 'bomb' ? guy.y + art.h : this.feet(guy) - art.h
        const t = unit.move === 'bomb' ? Math.max(0.25, Math.sqrt(Math.max(4, y - sy) / 110)) : 0.95
        this.shots.push({ id: unit.shot, x: sx, y: sy, vx: (x - sx) / t, vy: (y - sy) / t - 110 * t, gravity: 220, goal: [x, y], life: t, boom: true })
      } else if (unit.move === 'beam') {
        const [x, y] = this.aim()
        this.beams.push({ from: [guy.x + art.w, this.feet(guy) - art.h + 3], to: [x, y], life: 0.09, zig: unit.id === 'wizard' })
        this.hit(x, y, 'zap')
      } else if (unit.move === 'orbit') {
        const [x, y] = this.aim(true)
        this.beams.push({ from: [x, guy.y + 6], to: [x, y], life: 0.22, thick: true })
        guy.x = x - 4
        this.hit(x, y, 'boom')
        this.hit(x + 1, y, null)
      }
    }
    if (unit.move === 'bomb') {
      guy.x = this.tx + 4 + ((guy.slot * 17) % 50) + Math.sin(this.time * 0.7 + guy.phase) * 14
      guy.y = Math.max(this.ceiling, this.top - 34 - (guy.slot % 3) * 10 + Math.sin(this.time * 1.7 + guy.phase) * 2)
    }
    if (unit.move === 'orbit') {
      guy.x += Math.sin(this.time * 0.4 + guy.phase * 2) * dt * 16
      guy.y = this.ceiling + (guy.slot % 2) * 9
    }
    if (this.settings.shouts && Math.random() < dt * 0.012 && !this.words.some((w) => w.bubble)) {
      const text = choose(Math.random() < 0.65 ? SHOUTS[unit.id] : SHOUTS.any)
      const y = guy.y !== undefined ? guy.y + art.h + 8 : this.feet(guy) - art.h - 6
      this.say(guy.x + art.w / 2, y, text, { bubble: true, life: 2.2, follow: guy })
    }
  }

  // The left face of the target, or the middle of where it stood.
  edge(guy) {
    const row = SIZE - 4 - Math.floor(guy.phase * 2)
    for (let x = 0; x < this.target.w; x++) if (this.solid(x, row)) return this.tx + x
    return this.tx + 24
  }
  feet(guy) {
    const x = Math.max(0, Math.min(this.w - 1, Math.round(guy.x + 3)))
    return this.ground + guy.row - guy.up - (guy.unit.move === 'melee' || guy.unit.move === 'carry' ? this.pile[x] : 0)
  }

  // ---- The pile ----
  // Its size shows how many seconds of carrying is waiting on the floor.
  get volume() {
    return this.pile.reduce((a, b) => a + b, 0)
  }
  settle(x) {
    x = Math.max(24, Math.min(this.w - 2, Math.round(x)))
    for (let i = 0; i < 40; i++) {
      if (this.pile[x - 1] < this.pile[x] - 0 && x > 24) x--
      else if (this.pile[x + 1] < this.pile[x] - 0 && x < this.w - 2) x++
      else break
    }
    this.pile[x]++
  }
  scoop(x) {
    for (let i = -6; i < 6; i++) if (this.pile[x + i] > 0) this.pile[x + i]--
  }
  balancePile(waiting) {
    const want = Math.min(this.w * 9, 70 * Math.log2(1 + waiting))
    const have = this.volume
    for (let i = 0; i < Math.min(12, (have - want) / 12); i++) {
      let tallest = 24
      for (let x = 24; x < this.w; x++) if (this.pile[x] > this.pile[tallest]) tallest = x
      if (this.pile[tallest] > 0) this.pile[tallest]--
    }
    if (have < want - 6) for (let i = 0; i < Math.min(8, (want - have) / 30); i++) this.settle(this.tx + rand(-16, 46))
    this.wantPile = want
  }

  // ---- A frame ----
  frame(dt, game, s) {
    const { run } = game
    this.time += dt
    this.impacts = this.impacts ?? []
    if (run.level !== this.level) this.newTarget(run.level)
    if (!run.wait && this.drop > 0 && this.drop < 1) this.drop = 0
    if (this.drop > 0) {
      this.drop = Math.max(0, run.wait > 0 ? run.wait / CONFIG.arrival : this.drop - dt * 4)
      if (this.drop === 0) {
        this.shake = Math.max(this.shake, 3)
        for (let i = 0; i < 14; i++) this.fling(this.tx + rand(0, SIZE), this.ground, 1, 0.6)
      }
    }
    const speed = s.speed
    this.recruit(game)
    for (const guy of this.guys) this.step(guy, dt, game, speed)

    this.shots = this.shots.filter((shot) => {
      shot.life -= dt
      shot.vy += shot.gravity * dt
      shot.x += shot.vx * dt
      shot.y += shot.vy * dt
      if (shot.life > 0) return true
      for (let i = 0; i < (shot.boom ? 4 : 1); i++) this.hit(shot.goal[0] + rand(-3, 3) * (shot.boom ? 1 : 0), shot.goal[1] + rand(-3, 3) * (shot.boom ? 1 : 0), i ? null : shot.boom ? 'boom' : null)
      return false
    })

    // Chip until the picture matches the target's health.
    if (this.drop === 0) {
      const goal = Math.ceil(this.total * Math.max(0, run.hp / this.info.hp))
      let extra = this.left - goal
      const all = extra
      while (extra-- > 0) {
        const [x, y] = this.impacts.length ? choose(this.impacts) : this.guys.length ? this.aim() : [this.tx + 20, this.top + 30]
        this.chip(x, y, all > 160 && extra % 4)
      }
    }
    // Hits always throw off a spark, even when they barely make a dent.
    for (const [x, y] of this.impacts.slice(0, 6)) if (this.bits.length < 220 && Math.random() < 0.5) this.fling(x, y, Math.random() < 0.4 ? 2 : 1, 0.8)
    this.impacts = []

    this.bits = this.bits.filter((bit) => {
      bit.vy += 240 * dt
      bit.x += bit.vx * dt
      bit.y += bit.vy * dt
      const x = Math.round(bit.x)
      if (x < 0 || x >= this.w) return false
      if (bit.y < this.ground - this.pile[x]) return true
      if (this.volume < this.wantPile) this.settle(x)
      return false
    })
    this.balancePile(run.pile / Math.max(s.carry, 1e-9))
    for (const beam of this.beams) beam.life -= dt
    this.beams = this.beams.filter((b) => b.life > 0)
    for (const w of this.words) w.age += dt
    this.words = this.words.filter((w) => w.age < w.life)
    if (this.finger && (this.finger.age += dt) > 0.18) this.finger = null
    this.shake = Math.max(0, this.shake - dt * 14)

    if (this.shiny) {
      const p = this.shiny
      p.age += dt
      p.x += p.vx * dt
      p.y = p.base + Math.sin(p.age * 2.4) * 9
      if (p.age > CONFIG.shiny.stay) this.shiny = null
    } else if (game.all.broken > 3 && (this.shinyIn -= dt * s['shiny.rate']) <= 0) {
      this.shinyIn = rand(CONFIG.shiny.min, CONFIG.shiny.max)
      const right = Math.random() < 0.5
      this.shiny = { x: right ? -8 : this.w + 8, vx: ((right ? 1 : -1) * (this.w + 16)) / CONFIG.shiny.stay, base: rand(this.ceiling + 9, this.ground - 30), y: -99, age: 0 }
    }
    this.draw(game)
  }

  draw(game) {
    const { ctx, colours, w, h } = this
    const [, fg, accent, bg] = colours
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    if (this.settings.shake && this.shake > 0.5) ctx.translate(Math.round(rand(-this.shake, this.shake) / 2), Math.round(rand(-this.shake, this.shake) / 2))

    for (const [x, y, bright] of this.stars) {
      ctx.fillStyle = bright ? fg : accent
      ctx.fillRect(x, y, 1, 1)
    }
    // Ground: a line, then a scatter that thins out.
    ctx.fillStyle = fg
    ctx.fillRect(-8, this.ground, w + 16, 1)
    ctx.fillStyle = accent
    for (let y = 3; y < 20; y += 4) for (let x = (y * 7) % 11; x < w; x += 9 + y) ctx.fillRect(x, this.ground + y, 2, 1)
    const hut = this.sprite('hut')
    ctx.drawImage(hut, 1, this.ground - hut.height)

    if (this.target) {
      const fall = Math.round(this.drop ** 2 * (this.top + SIZE + 10))
      ctx.drawImage(this.targetImage, this.tx, this.top - fall)
    }
    // The pile, with a speckle so it reads as rubble.
    for (let x = 0; x < w; x++) {
      const tall = Math.round(this.pile[x])
      if (!tall) continue
      ctx.fillStyle = accent
      ctx.fillRect(x, this.ground - tall, 1, tall)
      ctx.fillStyle = fg
      for (let y = (x * 5) % 7; y < tall; y += 7) ctx.fillRect(x, this.ground - y - 1, 1, 1)
      if (x % 3 === 0 && tall > 2) {
        ctx.fillStyle = bg
        ctx.fillRect(x, this.ground - ((x * 7) % tall), 1, 1)
      }
    }

    for (const beam of this.beams) this.drawBeam(beam)
    const jump = game.run.hyped > 0
    for (const guy of this.guys) {
      const { unit } = guy
      const flying = unit.move === 'bomb' || unit.move === 'orbit'
      const walking = unit.move === 'melee' || unit.move === 'carry'
      const frame = Math.floor(this.time * (walking ? 9 : 3) + guy.phase) % 2
      const image = this.sprite(unit.id, frame)
      const x = Math.round(guy.x - 1 - (unit.move === 'shoot' || unit.move === 'lob' ? guy.kick * 2 : 0))
      const hop = jump && !flying ? Math.abs(Math.sin(this.time * 14 + guy.phase)) * 4 : 0
      const y = Math.round(flying ? guy.y : this.feet(guy) - image.height - hop)
      const back = unit.move === 'carry' && guy.state === 'back'
      if (back) {
        ctx.save()
        ctx.translate(x + image.width, y)
        ctx.scale(-1, 1)
        ctx.drawImage(image, 0, 0)
        ctx.restore()
        if (guy.load) {
          ctx.fillStyle = accent
          ctx.fillRect(x + 1, y - 3, 4, 3)
          ctx.fillStyle = fg
          ctx.fillRect(x + 2, y - 5, 2, 2)
        }
      } else ctx.drawImage(image, x, y)
    }
    for (const shot of this.shots) ctx.drawImage(this.sprite(shot.id), Math.round(shot.x) - 1, Math.round(shot.y) - 1)
    for (const bit of this.bits) {
      ctx.fillStyle = colours[bit.colour]
      ctx.fillRect(Math.round(bit.x), Math.round(bit.y), 1, 1)
    }
    if (this.shiny) ctx.drawImage(this.sprite('shiny'), Math.round(this.shiny.x) - 7, Math.round(this.shiny.y) - 4)
    if (this.finger) ctx.drawImage(this.sprite('finger'), Math.round(this.finger.x), Math.round(this.finger.y + 1 + this.finger.age * 20))
    if (game.all.pokes < 3 && this.target && Math.floor(this.time * 2) % 2 === 0) this.drawWord({ x: this.tx + SIZE / 2, y: this.top + 8, text: 'POKE IT', bubble: true, age: 1 })
    for (const word of this.words) this.drawWord(word)
  }

  drawBeam({ from, to, zig, thick }) {
    const { ctx } = this
    const [x1, y1] = from.map(Math.round)
    const [x2, y2] = to.map(Math.round)
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1)
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x1 + ((x2 - x1) * i) / n)
      const y = Math.round(y1 + ((y2 - y1) * i) / n + (zig ? [0, 2, 3, 1, -1, -3][Math.floor(i / 3) % 6] : 0))
      ctx.fillStyle = this.colours[2]
      if (thick) ctx.fillRect(x - 2, y, 5, 1)
      ctx.fillStyle = this.colours[thick || zig ? 1 : 2]
      ctx.fillRect(x, y, 1, 1)
    }
  }

  drawWord({ x, y, text, bubble, rise, age, colour = 1, follow }) {
    const { ctx, colours } = this
    const width = textWidth(text)
    if (follow && follow.y === undefined) {
      x = follow.x + 3
      y = this.feet(follow) - this.art[follow.unit.id][0].h - 6
    }
    let left = Math.round(x - width / 2)
    left = Math.max(4, Math.min(this.w - width - 4, left))
    const top = Math.max(4, Math.round(y - 5 - (rise ? age * 16 : 0)))
    if (bubble) {
      ctx.fillStyle = colours[1]
      ctx.fillRect(left - 3, top - 2, width + 6, 9)
      ctx.fillRect(left - 2, top - 3, width + 4, 11)
      ctx.fillRect(Math.round(x), top + 8, 2, 2)
      ctx.fillStyle = colours[3]
    } else {
      ctx.fillStyle = colours[3]
      ctx.fillRect(left - 1, top - 1, width + 2, 7)
      ctx.fillStyle = colours[colour]
    }
    eachTextPixel(text, (i, j) => ctx.fillRect(left + i, top + j, 1, 1))
  }
}
