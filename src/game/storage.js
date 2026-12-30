// Saves, in this browser. Storage can be missing, full or full of nonsense.
import { newGame } from './engine.js'

const KEY = 'squarez3'

function read(text) {
  const data = JSON.parse(text)
  if (data?.game?.version !== 1 || typeof data.game.run?.dust !== 'number') return null
  // Fill in anything added since the save was made.
  const fresh = newGame()
  const { game } = data
  return {
    at: Number(data.at) || Date.now(),
    game: {
      ...fresh, ...game,
      run: { ...fresh.run, ...game.run },
      perks: { ...fresh.perks, ...game.perks },
      auto: { ...fresh.auto, ...game.auto },
      all: { ...fresh.all, ...game.all },
    },
  }
}

export function loadGame() {
  try {
    return read(localStorage.getItem(KEY))
  } catch {
    return null
  }
}
export function saveGame(game) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), game }))
    return true
  } catch {
    return false
  }
}

export const exportSave = (game) => btoa(JSON.stringify({ at: Date.now(), game }))
export function importSave(text) {
  try {
    return read(atob(text.trim()))
  } catch {
    return null
  }
}

const DEFAULTS = { sound: true, music: false, shouts: true, shake: true, palette: 'plum' }
export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(`${KEY}.settings`)) }
  } catch {
    return DEFAULTS
  }
}
export function saveSettings(settings) {
  try {
    localStorage.setItem(`${KEY}.settings`, JSON.stringify(settings))
  } catch {
    // The settings still apply for this visit.
  }
}
