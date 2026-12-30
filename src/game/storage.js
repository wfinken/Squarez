// Everything the game remembers, kept in this browser. Storage can be full,
// blocked or out of date, and the game has to carry on regardless.
const PREFIX = 'squarez2.'

export function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(PREFIX + key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Nothing to be done; the game still works for this visit.
  }
}

export const loadGame = (mode) => {
  const game = load(`game-${mode}`, null)
  return game?.version === 1 && Array.isArray(game.floor) ? game : null
}

const NO_RECORDS = { nights: 0, wins: 0, best: 0, furthest: 0, bestCall: 0, squares: 0, daily: {} }
export const loadRecords = () => ({ ...NO_RECORDS, ...load('records', {}) })

export const dayKey = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

const daySeed = /^daily-(.+)$/

// Adds a finished night. A night that carries on into the encore has already
// been counted once, so `again` only raises the bests.
export function record(records, game, again = false) {
  const danced = dancesCleared(game)
  const next = {
    ...records,
    nights: records.nights + (again ? 0 : 1),
    wins: records.wins + (!again && game.phase === 'won' ? 1 : 0),
    best: Math.max(records.best, game.total),
    furthest: Math.max(records.furthest, danced),
    bestCall: Math.max(records.bestCall, game.stats.bestCall),
    squares: records.squares + game.stats.squares - (again ? (game.countedSquares ?? 0) : 0),
    daily: { ...records.daily },
  }
  const day = game.mode === 'daily' && daySeed.exec(game.seed)?.[1]
  if (day) {
    const before = next.daily[day]
    if (!before || game.total > before.total) next.daily[day] = { total: game.total, dances: danced }
    for (const old of Object.keys(next.daily).sort().slice(0, -60)) delete next.daily[old]
  }
  return next
}

// Dances cleared: all of them after a win, otherwise all but the last one tried.
export const dancesCleared = (game) => (game.phase === 'won' || game.phase === 'interval' ? game.dance : game.dance - 1)
