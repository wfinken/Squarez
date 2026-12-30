const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc']

export function format(n) {
  if (!Number.isFinite(n)) return 'Loads'
  if (n < 10 && n % 1 > 0.049) return n.toFixed(1)
  if (n < 1000) return String(Math.floor(n + 1e-6))
  let group = Math.floor(Math.log10(n) / 3 + 1e-9)
  let short = n / 1000 ** group
  if (short >= 999.5) {
    short /= 1000
    group++
  }
  if (group >= SUFFIXES.length) return n.toExponential(2).replace('+', '')
  return short.toFixed(short < 9.995 ? 2 : short < 99.95 ? 1 : 0) + SUFFIXES[group]
}

export function duration(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h) return `${h}h ${m}m`
  return m ? `${m}m` : `${Math.floor(seconds)}s`
}
