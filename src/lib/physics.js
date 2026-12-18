export const GRAVITY = 9.8

/** Altura del objeto (m) en el instante t (s). El suelo está en h = 0. */
export function heightAt(h0, v0, t, g = GRAVITY) {
  const h = h0 + v0 * t - 0.5 * g * t * t
  return Math.max(0, h)
}

/** Velocidad vertical (m/s) en el instante t (s). Positiva = hacia arriba. */
export function velocityAt(v0, t, g = GRAVITY) {
  return v0 - g * t
}

/** Tiempo (s) que tarda en llegar al suelo. */
export function flightTime(h0, v0, g = GRAVITY) {
  if (h0 <= 0) return 0
  return (v0 + Math.sqrt(v0 * v0 + 2 * g * h0)) / g
}

/** Altura máxima (m) que alcanza el objeto. */
export function maxHeight(h0, v0, g = GRAVITY) {
  return v0 > 0 ? h0 + (v0 * v0) / (2 * g) : h0
}

/** Puntos de la trayectoria completa hasta tEnd, para dibujarla. */
export function trajectoryPoints(h0, v0, tEnd, count = 64, g = GRAVITY) {
  if (tEnd <= 0) return [{ t: 0, h: h0 }]
  const points = []
  for (let i = 0; i <= count; i++) {
    const t = (tEnd * i) / count
    points.push({ t, h: heightAt(h0, v0, t, g) })
  }
  return points
}
