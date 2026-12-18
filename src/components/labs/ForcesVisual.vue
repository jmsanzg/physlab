<script setup>
import { computed } from 'vue'
import { formatDecimal as f } from '../../lib/format.js'

const props = defineProps({
  mode: { type: String, required: true },
  values: { type: Object, required: true },
  result: { type: Object, required: true },
  config: { type: Object, default: () => ({}) },
})

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const arrowLen = (value, max, base, span) => base + Math.pow(clamp(value / max, 0, 1), 0.6) * span

const hudLines = computed(() => {
  switch (props.mode) {
    case 'sum':
      return ['Mismo sentido', 'Las fuerzas se suman']
    case 'net':
      return ['Sentidos opuestos', 'Primero se restan: F₁ − F₂']
    case 'friction':
      return [`a = ${f(props.result.a, 2)} m/s²`, `Fᵣ = ${f(props.result.fr, 1)} N`]
    default:
      return []
  }
})

const bubbleText = computed(() => {
  switch (props.mode) {
    case 'sum':
      return `ΣF = ${f(props.result.fr)} N`
    case 'net':
      return `a = ${f(props.result.a, 2)} m/s²`
    case 'friction':
      return `F = ${f(props.result.f, 1)} N`
    default:
      return ''
  }
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  switch (props.mode) {
    case 'sum':
      return `Una mesa empujada por dos fuerzas de ${f(v.f1)} y ${f(v.f2)} newtons en el mismo sentido. La fuerza resultante es ${f(r.fr)} newtons.`
    case 'net':
      return `Un cuerpo de ${f(v.masa, 1)} kilogramos empujado con ${f(v.f1)} newtons hacia la derecha y ${f(v.f2)} newtons hacia la izquierda. La fuerza neta es ${f(r.fneta, 1)} newtons y la aceleración ${f(r.a, 2)} metros por segundo al cuadrado.`
    case 'friction':
      return `Un cuerpo de ${f(v.masa)} kilogramos se mueve con rozamiento. La fuerza aplicada necesaria es ${f(r.f, 1)} newtons.`
    default:
      return 'Escena de fuerzas'
  }
})

// Medidas de flechas
const sumLen1 = computed(() => arrowLen(props.values.f1, 300, 64, 142))
const sumLen2 = computed(() => arrowLen(props.values.f2, 300, 64, 142))
const sumLenR = computed(() => arrowLen(props.result.fr, 600, 78, 286))
const netLen1 = computed(() => arrowLen(props.values.f1, 100, 54, 150))
const netLen2 = computed(() => arrowLen(props.values.f2, 100, 54, 150))
const netLenR = computed(() => arrowLen(Math.abs(props.result.fneta), 100, 54, 190))
const netSign = computed(() => (props.result.fneta >= 0 ? 1 : -1))
const fricLenF = computed(() => arrowLen(props.result.f, 4500, 55, 220))
const fricLenFr = computed(() => arrowLen(props.result.fr, 600, 42, 140))
</script>

<template>
  <div class="forces-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <pattern id="forces-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0 H0 V40" fill="none" stroke="#c9dde8" stroke-width="1" />
        </pattern>
        <marker id="fa-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="24" markerHeight="24" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#0f6b64" />
        </marker>
        <marker id="fa-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="24" markerHeight="24" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ff6b2c" />
        </marker>
        <marker id="fa-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#d9534f" />
        </marker>
        <marker id="fa-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#334155" />
        </marker>
        <linearGradient id="forces-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#dfecef" />
          <stop offset="1" stop-color="#c9dde4" />
        </linearGradient>
      </defs>

      <rect width="800" height="372" fill="#eff7fa" />
      <rect width="800" height="372" fill="url(#forces-grid)" opacity="0.55" />
      <rect y="372" width="800" height="128" fill="url(#forces-floor)" />
      <line x1="0" y1="372" x2="800" y2="372" stroke="#9ebeca" stroke-width="3" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="330" height="74" rx="18" fill="#ffffff" fill-opacity="0.92" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Suma de fuerzas en el mismo sentido ───────── -->
      <template v-if="mode === 'sum'">
        <ellipse cx="310" cy="374" rx="92" ry="12" fill="#0f172a" opacity="0.16" />
        <!-- mesa -->
        <g>
          <rect x="254" y="218" width="116" height="146" rx="10" fill="#e2b57f" />
          <rect x="254" y="218" width="116" height="16" rx="8" fill="#c8975e" />
          <line x1="254" y1="280" x2="370" y2="280" stroke="#b7834b" stroke-width="3" opacity="0.55" />
          <line x1="254" y1="326" x2="370" y2="326" stroke="#b7834b" stroke-width="3" opacity="0.55" />
          <line x1="284" y1="234" x2="284" y2="360" stroke="#b7834b" stroke-width="3" opacity="0.35" />
          <line x1="340" y1="234" x2="340" y2="360" stroke="#b7834b" stroke-width="3" opacity="0.35" />
          <text x="312" y="303" text-anchor="middle" class="crate-label">MESA</text>
        </g>
        <!-- F1 y F2 hacia la derecha -->
        <line x1="392" y1="250" :x2="392 + sumLen1" y2="250" stroke="#0f6b64" stroke-width="8" stroke-linecap="round" marker-end="url(#fa-teal)" />
        <text x="398" y="236" class="arrow-label">F₁ = {{ f(values.f1) }} N</text>
        <line x1="392" y1="300" :x2="392 + sumLen2" y2="300" stroke="#0f6b64" stroke-width="8" stroke-linecap="round" marker-end="url(#fa-teal)" />
        <text x="398" y="286" class="arrow-label">F₂ = {{ f(values.f2) }} N</text>
        <!-- Resultante -->
        <line x1="392" y1="352" :x2="392 + sumLenR" y2="352" stroke="#ff6b2c" stroke-width="12" stroke-linecap="round" marker-end="url(#fa-orange)" />
        <text x="398" y="337" class="arrow-label arrow-label--orange">ΣF = {{ f(result.fr) }} N</text>
      </template>

      <!-- ───────── Fuerza neta y aceleración ───────── -->
      <template v-else-if="mode === 'net'">
        <ellipse cx="350" cy="374" rx="96" ry="12" fill="#0f172a" opacity="0.16" />
        <rect x="282" y="214" width="136" height="150" rx="14" fill="#7fc8b8" />
        <rect x="282" y="214" width="136" height="22" rx="11" fill="#5fb6a3" />
        <rect x="312" y="252" width="76" height="48" rx="10" fill="#ffffff" fill-opacity="0.82" />
        <text x="350" y="275" text-anchor="middle" class="crate-label crate-label--dark">m = {{ f(values.masa, 1) }} kg</text>
        <text x="350" y="292" text-anchor="middle" class="crate-label crate-label--small">cuerpo</text>

        <!-- Fuerza hacia la derecha -->
        <line v-if="values.f1 > 0" x1="434" y1="258" :x2="434 + netLen1" y2="258" stroke="#0f6b64" stroke-width="9" stroke-linecap="round" marker-end="url(#fa-teal)" />
        <text x="440" y="242" class="arrow-label">F₁ = {{ f(values.f1) }} N →</text>
        <!-- Fuerza hacia la izquierda -->
        <line v-if="values.f2 > 0" x1="266" y1="258" :x2="266 - netLen2" y2="258" stroke="#334155" stroke-width="9" stroke-linecap="round" marker-end="url(#fa-dark)" />
        <text x="260" y="242" text-anchor="end" class="arrow-label">← F₂ = {{ f(values.f2) }} N</text>

        <!-- Fuerza neta encima del cuerpo -->
        <line
          v-if="Math.abs(result.fneta) > 1e-9"
          x1="350"
          y1="166"
          :x2="350 + netSign * netLenR"
          y2="166"
          :stroke="result.fneta > 0 ? '#ff6b2c' : '#d9534f'"
          stroke-width="11"
          stroke-linecap="round"
          :marker-end="result.fneta > 0 ? 'url(#fa-orange)' : 'url(#fa-red)'"
        />
        <text x="350" y="142" text-anchor="middle" class="arrow-label" :class="result.fneta > 0 ? 'arrow-label--orange' : 'arrow-label--red'">
          F neta = {{ f(result.fneta, 1) }} N {{ Math.abs(result.fneta) < 1e-9 ? '' : result.fneta > 0 ? '→' : '←' }}
        </text>
      </template>

      <!-- ───────── Fuerza aplicada con rozamiento ───────── -->
      <template v-else-if="mode === 'friction'">
        <ellipse cx="365" cy="374" rx="98" ry="12" fill="#0f172a" opacity="0.16" />
        <rect x="298" y="216" width="134" height="150" rx="14" fill="#f3d9b5" />
        <rect x="298" y="216" width="134" height="22" rx="11" fill="#dfc092" />
        <line x1="298" y1="282" x2="432" y2="282" stroke="#caa877" stroke-width="3" opacity="0.55" />
        <rect x="316" y="246" width="98" height="46" rx="10" fill="#ffffff" fill-opacity="0.82" />
        <text x="365" y="270" text-anchor="middle" class="crate-label crate-label--dark">m = {{ f(values.masa) }} kg</text>
        <text x="365" y="287" text-anchor="middle" class="crate-label crate-label--small">bloque</text>

        <!-- Fuerza aplicada hacia la derecha -->
        <line x1="448" y1="258" :x2="448 + fricLenF" y2="258" stroke="#ff6b2c" stroke-width="11" stroke-linecap="round" marker-end="url(#fa-orange)" />
        <text x="454" y="242" class="arrow-label arrow-label--orange">F = {{ f(result.f, 1) }} N →</text>
        <!-- Rozamiento hacia la izquierda -->
        <line x1="282" y1="316" :x2="282 - fricLenFr" y2="316" stroke="#d9534f" stroke-width="8" stroke-linecap="round" marker-end="url(#fa-red)" />
        <text x="276" y="300" text-anchor="end" class="arrow-label arrow-label--red">← Fᵣ = {{ f(result.fr, 1) }} N</text>
        <text x="365" y="398" text-anchor="middle" class="floor-label">μ = {{ f(values.mu, 2) }} · s = {{ f(values.distancia) }} m · t = {{ f(values.tiempo, 1) }} s</text>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.forces-visual {
  width: 100%;
  height: 100%;
  background: #eff7fa;
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  font-family: var(--font-sans);
}

.hud-line1 {
  fill: #14313f;
  font-size: 25px;
  font-weight: 800;
}

.hud-line2 {
  fill: #526275;
  font-size: 20px;
  font-weight: 600;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 29px;
  font-weight: 800;
}

.crate-label {
  fill: #6c4a22;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.crate-label--dark {
  fill: #14313f;
  font-size: 23px;
  letter-spacing: 0;
}

.crate-label--small {
  fill: #5b6b7c;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
}

.arrow-label {
  fill: #14313f;
  font-size: 22px;
  font-weight: 800;
}

.arrow-label--orange {
  fill: #b5410d;
}

.arrow-label--red {
  fill: #a8322f;
}

.floor-label {
  fill: #45616f;
  font-size: 20px;
  font-weight: 600;
}
</style>
