import { DANCES } from './engine.js'
import { dancesCleared } from './storage.js'

export function shareText(game, date = new Date()) {
  const danced = dancesCleared(game)
  const row = Array.from({ length: DANCES }, (_, i) => (i < danced ? '🟩' : '⬜'))
  if (danced > DANCES) row.push(` +${danced - DANCES}`)
  const name = game.mode === 'daily'
    ? `Squarez, ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}`
    : 'Squarez'
  return `${name}\n${row.join('')}\n${game.total.toLocaleString()} applause\nhttps://squarez.williamfinken.com`
}
