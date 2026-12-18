import test from 'node:test'
import assert from 'node:assert/strict'
import { GRAVITY, heightAt, velocityAt, flightTime, maxHeight, trajectoryPoints } from './physics.js'
import { formatDecimal, formatSigned } from './format.js'

const close = (actual, expected, eps = 1e-9) => assert.ok(Math.abs(actual - expected) < eps, `${actual} ≉ ${expected}`)

test('altura con velocidad inicial: 30 + 5·2 − 4,9·4 = 20,4 m', () => {
  close(heightAt(30, 5, 2), 20.4)
})

test('caída desde el reposo: 30 − 4,9·4 = 10,4 m', () => {
  close(heightAt(30, 0, 2), 10.4)
})

test('nunca baja del suelo', () => {
  assert.equal(heightAt(10, 0, 10), 0)
  assert.equal(heightAt(10, 0, 100), 0)
})

test('tiempo de vuelo: en ese instante la altura es 0', () => {
  for (const [h0, v0] of [[30, 5], [30, 0], [30, -8], [10, 15], [80, 0]]) {
    const tf = flightTime(h0, v0)
    close(heightAt(h0, v0, tf), 0, 1e-7)
    assert.ok(tf > 0)
  }
})

test('tiempo de vuelo con lanzamiento hacia abajo es menor que soltándolo', () => {
  assert.ok(flightTime(30, -8) < flightTime(30, 0))
  assert.ok(flightTime(30, 8) > flightTime(30, 0))
})

test('altura máxima: solo sube si v0 > 0 y el vértice coincide con velocidad 0', () => {
  close(maxHeight(30, 5), 30 + 25 / (2 * GRAVITY))
  assert.equal(maxHeight(30, 0), 30)
  assert.equal(maxHeight(30, -5), 30)
  const apexT = 5 / GRAVITY
  close(velocityAt(5, apexT), 0)
  close(heightAt(30, 5, apexT), maxHeight(30, 5))
})

test('trayectoria: empieza arriba, termina en el suelo y respeta el número de puntos', () => {
  const tf = flightTime(30, 5)
  const pts = trajectoryPoints(30, 5, tf, 40)
  assert.equal(pts.length, 41)
  close(pts[0].h, 30)
  close(pts[0].t, 0)
  close(pts.at(-1).h, 0, 1e-7)
  close(pts.at(-1).t, tf)
  assert.equal(trajectoryPoints(10, 0, 0).length, 1)
})

test('formato español: coma decimal, sin ceros sobrantes y signo menos tipográfico', () => {
  assert.equal(formatDecimal(20.4), '20,4')
  assert.equal(formatDecimal(30), '30')
  assert.equal(formatDecimal(100), '100')
  assert.equal(formatDecimal(-14.6, 1), '−14,6')
  assert.equal(formatDecimal(-0.001), '0')
  assert.equal(formatDecimal(1.005, 2), '1,01')
  assert.equal(formatSigned(5), '+5')
  assert.equal(formatSigned(-5), '−5')
  assert.equal(formatSigned(0), '0')
})
