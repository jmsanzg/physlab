<script setup>
import { computed } from 'vue'
import { formatDecimal as f } from '../../lib/format.js'

const props = defineProps({
  mode: { type: String, default: 'atom' },
  values: { type: Object, required: true },
  result: { type: Object, required: true },
  config: { type: Object, default: () => ({}) },
})

const ELEMENTS = [
  '',
  ['Hidrógeno', 'H'],
  ['Helio', 'He'],
  ['Litio', 'Li'],
  ['Berilio', 'Be'],
  ['Boro', 'B'],
  ['Carbono', 'C'],
  ['Nitrógeno', 'N'],
  ['Oxígeno', 'O'],
  ['Flúor', 'F'],
  ['Neón', 'Ne'],
  ['Sodio', 'Na'],
  ['Magnesio', 'Mg'],
  ['Aluminio', 'Al'],
  ['Silicio', 'Si'],
  ['Fósforo', 'P'],
  ['Azufre', 'S'],
  ['Cloro', 'Cl'],
  ['Argón', 'Ar'],
  ['Potasio', 'K'],
  ['Calcio', 'Ca'],
]

const CX = 400
const CY = 278

const element = computed(() => ELEMENTS[Math.round(props.values.z)] || ['', ''])
const protonCount = computed(() => Math.max(0, Math.round(props.result.p)))
const neutronCount = computed(() => Math.max(0, Math.round(props.result.n)))
const electronCount = computed(() => Math.max(0, Math.round(props.result.e)))

const cluster = computed(() => {
  const total = Math.max(1, protonCount.value + neutronCount.value)
  const extent = total <= 4 ? 22 : total <= 10 ? 40 : total <= 20 ? 56 : 66
  const place = (count, parity) =>
    Array.from({ length: count }, (_, i) => {
      const slot = 2 * i + parity
      const r = 6 + extent * Math.sqrt(Math.min(1, (slot + 0.5) / total))
      const angle = slot * 2.39996
      return {
        x: CX + r * Math.cos(angle),
        y: CY + r * Math.sin(angle),
      }
    })
  return {
    protons: place(protonCount.value, 0),
    neutrons: place(neutronCount.value, 1),
  }
})

const electronDots = computed(() => {
  const count = electronCount.value
  const inner = Math.min(count, 8)
  const outer = Math.max(0, count - inner)
  const dots = []
  for (let i = 0; i < inner; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(inner, 1)
    dots.push({ x: CX + 118 * Math.cos(angle), y: CY + 118 * Math.sin(angle) })
  }
  for (let i = 0; i < outer; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(outer, 1)
    dots.push({ x: CX + 176 * Math.cos(angle), y: CY + 176 * Math.sin(angle) })
  }
  return dots
})

const ariaLabel = computed(
  () =>
    `Átomo de ${element.value[0]}: Z igual a ${f(props.values.z)} protones y A igual a ${f(props.values.a)}. Tiene ${f(props.result.n)} neutrones, ${f(props.result.p)} protones y ${f(props.result.e)} electrones.`,
)
</script>

<template>
  <div class="atom-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="atom-bg" cx="50%" cy="52%" r="75%">
          <stop offset="0" stop-color="#ffffff" />
          <stop offset="0.55" stop-color="#e8f5fb" />
          <stop offset="1" stop-color="#cfe6f2" />
        </radialGradient>
        <radialGradient id="atom-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffb38a" stop-opacity="0.45" />
          <stop offset="1" stop-color="#ffb38a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="800" height="500" fill="url(#atom-bg)" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="356" height="78" rx="18" fill="#ffffff" fill-opacity="0.92" />
        <text x="22" y="33" class="hud-line1">Z = {{ f(values.z) }} protones · A = {{ f(values.a) }}</text>
        <text x="22" y="61" class="hud-line2">{{ element[0] }} ({{ element[1] }})</text>
      </g>
      <g transform="translate(530 22)">
        <rect width="244" height="78" rx="20" fill="#ff6b2c" />
        <text x="122" y="48" text-anchor="middle" class="hud-bubble">N = {{ f(result.n) }} neutrones</text>
      </g>

      <!-- órbitas -->
      <g fill="none" stroke="#6ea9c6" stroke-width="2.5" opacity="0.45">
        <circle :cx="CX" :cy="CY" r="118" />
        <circle :cx="CX" :cy="CY" r="176" />
        <circle :cx="CX" :cy="CY" r="222" stroke-dasharray="4 10" opacity="0.7" />
      </g>

      <!-- electrones girando -->
      <g class="atom-electrons">
        <g v-for="(dot, index) in electronDots" :key="index">
          <circle :cx="dot.x" :cy="dot.y" r="11" fill="#1ab394" opacity="0.24" />
          <circle :cx="dot.x" :cy="dot.y" r="7" fill="#0f8f7a" stroke="#ffffff" stroke-width="2" />
          <text :x="dot.x" :y="dot.y + 3.4" text-anchor="middle" class="electron-sign">−</text>
        </g>
      </g>

      <!-- núcleo -->
      <circle :cx="CX" :cy="CY" r="82" fill="url(#atom-glow)" />
      <circle :cx="CX" :cy="CY" r="76" fill="#f8fbfd" opacity="0.7" />
      <g>
        <circle
          v-for="(dot, index) in cluster.neutrons"
          :key="`n-${index}`"
          :cx="dot.x"
          :cy="dot.y"
          r="6.4"
          fill="#64748b"
          stroke="#ffffff"
          stroke-width="1.6"
        />
        <circle
          v-for="(dot, index) in cluster.protons"
          :key="`p-${index}`"
          :cx="dot.x"
          :cy="dot.y"
          r="6.4"
          fill="#ff7a3d"
          stroke="#ffffff"
          stroke-width="1.6"
        />
      </g>
      <text :x="CX" :y="372" text-anchor="middle" class="nucleus-label">núcleo</text>
      <text x="400" y="126" text-anchor="middle" class="cortex-label">corteza</text>

      <!-- leyenda -->
      <g transform="translate(92 442)">
        <rect width="616" height="42" rx="16" fill="#ffffff" fill-opacity="0.88" />
        <circle cx="28" cy="21" r="7" fill="#ff7a3d" />
        <text x="42" y="27" class="legend-text">Protón (p⁺) = {{ f(result.p) }}</text>
        <circle cx="234" cy="21" r="7" fill="#64748b" />
        <text x="248" y="27" class="legend-text">Neutrón (n⁰) = {{ f(result.n) }}</text>
        <circle cx="440" cy="21" r="7" fill="#0f8f7a" />
        <text x="454" y="27" class="legend-text">Electrón (e⁻) = {{ f(result.e) }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.atom-visual {
  width: 100%;
  height: 100%;
  background: #e8f5fb;
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  font-family: var(--font-sans);
}

.hud-line1 {
  fill: #14313f;
  font-size: 24px;
  font-weight: 800;
}

.hud-line2 {
  fill: #0b6f5f;
  font-size: 21px;
  font-weight: 700;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 25px;
  font-weight: 800;
}

.electron-sign {
  fill: #ffffff;
  font-size: 11px;
  font-weight: 800;
}

.nucleus-label,
.cortex-label {
  fill: #45616f;
  font-size: 18px;
  font-weight: 700;
}

.legend-text {
  fill: #1e3344;
  font-size: 19px;
  font-weight: 700;
}

.atom-electrons {
  transform-box: view-box;
  transform-origin: 400px 278px;
  animation: atom-spin 22s linear infinite;
}

@keyframes atom-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .atom-electrons {
    animation: none;
  }
}
</style>
