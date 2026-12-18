const MINUS = '\u2212'

/** Número con coma decimal y sin ceros sobrantes. Ej.: 20.40 -> "20,4". */
export function formatDecimal(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—'
  const rounded = Math.round((value + Math.sign(value) * Number.EPSILON) * 10 ** decimals) / 10 ** decimals
  if (rounded === 0) return '0'
  let text = rounded.toFixed(decimals)
  if (decimals > 0) text = text.replace(/\.?0+$/, '')
  return text.replace('-', MINUS).replace('.', ',')
}

/** Número con signo explícito. Ej.: 5 -> "+5", -5 -> "−5". */
export function formatSigned(value, decimals = 0) {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-9) return '0'
  const sign = value > 0 ? '+' : MINUS
  return sign + formatDecimal(Math.abs(value), decimals)
}
