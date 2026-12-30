// Small seeded generators. Each stream's state is one number, so it saves as JSON.
export function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

// Advances streams[name] and returns a number from 0 up to 1.
export function next(streams, name) {
  streams[name] = (streams[name] + 0x6d2b79f5) >>> 0
  let t = streams[name]
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const pick = (streams, name, list) => list[Math.floor(next(streams, name) * list.length)]

export function shuffle(streams, name, list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next(streams, name) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
