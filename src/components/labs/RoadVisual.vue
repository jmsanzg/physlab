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

const hudLines = computed(() => {
  const v = props.values
  switch (props.mode) {
    case 'cyclist':
      return [`d = ${f(v.d, 2)} km`, `t = ${f(v.t)} min`]
    case 'bus':
      return [`v = ${f(v.velocidad)} km/h`, `t = ${f(v.tiempo)} min`]
    case 'braking':
      return [`v inicial = ${f(v.vi)} m/s`, `t = ${f(v.t, 1)} s`]
    case 'encounter':
      return [`d = ${f(v.distancia, 1)} km`, `v₁ = ${f(v.v1, 1)} m/s · v₂ = ${f(v.v2, 1)} m/s`]
    case 'plane':
      return [`v₀ = ${f(v.v0)} km/h`, `d = ${f(v.distancia)} m`]
    default:
      return []
  }
})

const bubbleText = computed(() => {
  const r = props.result
  switch (props.mode) {
    case 'cyclist':
      return `v = ${f(r.v, 2)} km/h`
    case 'bus':
      return `d = ${f(r.d, 2)} km`
    case 'braking':
      return `a = ${f(r.a, 2)} m/s²`
    case 'encounter':
      return `t = ${f(r.t, 2)} min`
    case 'plane':
      return `t = ${f(r.t, 1)} s`
    default:
      return ''
  }
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  switch (props.mode) {
    case 'cyclist':
      return `Una ciclista recorre ${f(v.d, 2)} kilómetros en ${f(v.t)} minutos a una velocidad media de ${f(r.v, 2)} kilómetros por hora.`
    case 'bus':
      return `Un autobús viaja a ${f(v.velocidad)} kilómetros por hora durante ${f(v.tiempo)} minutos y recorre ${f(r.d, 2)} kilómetros.`
    case 'braking':
      return `Un coche frena desde ${f(v.vi)} metros por segundo en ${f(v.t, 1)} segundos con una aceleración de ${f(r.a, 2)} metros por segundo al cuadrado.`
    case 'encounter':
      return `Dos ciclistas separados ${f(v.distancia, 1)} kilómetros van al encuentro a ${f(v.v1, 1)} y ${f(v.v2, 1)} metros por segundo; se encuentran en ${f(r.t, 2)} minutos.`
    case 'plane':
      return `Un avión aterriza a ${f(v.v0)} kilómetros por hora y se detiene tras ${f(v.distancia)} metros en ${f(r.t, 1)} segundos.`
    default:
      return 'Escena de movimiento'
  }
})

// Posiciones y duraciones ligadas a los datos.
const rideDuration = computed(() => clamp(42 / Math.max(props.result.v, 1), 1.4, 7))
const busX = computed(() => 108 + clamp(props.result.d / 240, 0, 1) * 430)
const skidWidth = computed(() => clamp(props.result.distancia / 300, 0.08, 1) * 340)
const carX = computed(() => 168 + skidWidth.value)
const share = computed(() => props.values.v1 / (props.values.v1 + props.values.v2 || 1))
const meetX = computed(() => 130 + share.value * 520)
const leftRiderX = computed(() => 86 + (meetX.value - 130) * 0.55)
const rightRiderX = computed(() => 704 - (704 - meetX.value) * 0.55)
const planeX = computed(() => 128 + clamp(props.values.distancia / 4000, 0.05, 0.95) * 470)
</script>

<template>
  <div class="road-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="road-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#74c2ee" />
          <stop offset="0.7" stop-color="#c8e9f9" />
          <stop offset="1" stop-color="#e6f6fd" />
        </linearGradient>
        <linearGradient id="road-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9bd59b" />
          <stop offset="1" stop-color="#7cc283" />
        </linearGradient>
        <linearGradient id="road-asphalt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4b5b6d" />
          <stop offset="1" stop-color="#35424f" />
        </linearGradient>
      </defs>

      <!-- Paisaje común -->
      <rect width="800" height="330" fill="url(#road-sky)" />
      <circle cx="478" cy="66" r="26" fill="#fff4c9" opacity="0.9" />
      <circle cx="478" cy="66" r="40" fill="#fff4c9" opacity="0.25" />
      <g fill="#ffffff" opacity="0.78">
        <ellipse cx="408" cy="128" rx="44" ry="13" />
        <ellipse cx="438" cy="119" rx="26" ry="12" />
        <ellipse cx="88" cy="152" rx="38" ry="11" />
        <ellipse cx="112" cy="144" rx="22" ry="10" />
      </g>
      <path d="M0 320 Q120 270 250 305 T520 300 T800 315 V380 H0 Z" fill="#83c795" opacity="0.75" />
      <rect y="330" width="800" height="170" fill="url(#road-grass)" />

      <!-- Carretera -->
      <rect y="372" width="800" height="82" fill="url(#road-asphalt)" />
      <rect y="372" width="800" height="4" fill="#e2e8f0" opacity="0.75" />
      <rect y="450" width="800" height="4" fill="#e2e8f0" opacity="0.55" />
      <line x1="0" y1="413" x2="800" y2="413" stroke="#f8fafc" stroke-width="5" stroke-dasharray="38 30" opacity="0.85" />
      <rect y="454" width="800" height="46" fill="#6fb877" />

      <!-- Panel de datos y burbuja de resultado -->
      <g transform="translate(26 22)">
        <rect :width="mode === 'encounter' ? 372 : 336" height="74" rx="18" fill="#ffffff" fill-opacity="0.9" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Ciclista: velocidad media ───────── -->
      <template v-if="mode === 'cyclist'">
        <line x1="110" y1="345" x2="676" y2="345" stroke="#0f6b64" stroke-width="3" stroke-dasharray="6 9" stroke-linecap="round" opacity="0.6" />
        <circle cx="110" cy="345" r="6" fill="#0f6b64" />
        <circle cx="676" cy="345" r="6" fill="#0f6b64" />
        <text x="110" y="334" text-anchor="middle" class="scene-label">salida</text>
        <text x="676" y="334" text-anchor="middle" class="scene-label">llegada</text>

        <g transform="translate(96 366)">
          <g class="road-rider" :style="{ animationDuration: `${rideDuration}s` }">
            <line x1="-30" y1="22" x2="-8" y2="22" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.75" />
            <line x1="-22" y1="34" x2="-4" y2="34" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.5" />
            <circle cx="18" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
            <circle cx="66" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
            <path d="M18 38 L36 16 L52 38 Z M36 16 L58 38 M52 38 L66 38 M30 14 H40" fill="none" stroke="#0f6b64" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M40 16 L48 2" fill="none" stroke="#14313f" stroke-width="5" stroke-linecap="round" />
            <circle cx="54" cy="-4" r="9" fill="#ffb38a" />
            <path d="M48 -3 L62 -3 L56 12 L42 14 Z" fill="#ff7a3d" />
          </g>
        </g>
      </template>

      <!-- ───────── Autobús: MRU ───────── -->
      <template v-else-if="mode === 'bus'">
        <line x1="108" y1="346" x2="720" y2="346" stroke="#0f6b64" stroke-width="3" stroke-dasharray="6 9" stroke-linecap="round" opacity="0.55" />
        <line x1="108" y1="346" :x2="busX + 65" y2="346" stroke="#ff6b2c" stroke-width="5" stroke-linecap="round" />
        <circle cx="108" cy="346" r="6" fill="#0f6b64" />
        <text x="108" y="336" text-anchor="middle" class="scene-label">0 km</text>
        <text :x="Math.min(busX + 65, 700)" y="336" text-anchor="middle" class="scene-label scene-label--strong">{{ f(result.d, 1) }} km</text>

        <g :transform="`translate(${busX} 364)`">
          <ellipse cx="65" cy="68" rx="66" ry="7" fill="#0f172a" opacity="0.2" />
          <rect x="0" y="0" width="130" height="58" rx="13" fill="#1ab394" />
          <rect x="0" y="42" width="130" height="9" fill="#0f8f7a" opacity="0.7" />
          <rect x="12" y="10" width="25" height="21" rx="4" fill="#d9f4fb" />
          <rect x="43" y="10" width="25" height="21" rx="4" fill="#d9f4fb" />
          <rect x="74" y="10" width="25" height="21" rx="4" fill="#d9f4fb" />
          <rect x="105" y="10" width="18" height="30" rx="4" fill="#c7eefa" />
          <circle cx="31" cy="58" r="12" fill="#1e293b" />
          <circle cx="31" cy="58" r="5" fill="#cbd5e1" />
          <circle cx="100" cy="58" r="12" fill="#1e293b" />
          <circle cx="100" cy="58" r="5" fill="#cbd5e1" />
        </g>
      </template>

      <!-- ───────── Coche: aceleración al frenar ───────── -->
      <template v-else-if="mode === 'braking'">
        <line x1="168" y1="396" :x2="carX + 10" y2="396" stroke="#111827" stroke-width="5" stroke-linecap="round" opacity="0.38" />
        <line x1="168" y1="408" :x2="carX + 10" y2="408" stroke="#111827" stroke-width="4" stroke-linecap="round" opacity="0.28" stroke-dasharray="14 8" />
        <line x1="168" y1="372" x2="168" y2="454" stroke="#ffffff" stroke-width="4" opacity="0.75" />
        <text :x="Math.min(168 + skidWidth / 2 + 20, 640)" y="342" text-anchor="middle" class="scene-label scene-label--strong">recorre {{ f(result.distancia, 1) }} m</text>

        <g :transform="`translate(${carX} 366)`">
          <ellipse cx="60" cy="72" rx="62" ry="7" fill="#0f172a" opacity="0.22" />
          <path d="M22 12 Q30 0 48 0 H78 Q94 0 102 14 L108 28 H14 Z" fill="#0f6b64" />
          <rect x="4" y="24" width="114" height="30" rx="12" fill="#1ab394" />
          <path d="M34 12 H78 Q88 12 93 24 H26 Z" fill="#c7eefa" />
          <rect x="12" y="32" width="20" height="8" rx="4" fill="#ffdf9e" />
          <rect x="90" y="32" width="20" height="8" rx="4" fill="#ffdf9e" />
          <circle cx="30" cy="55" r="12" fill="#1e293b" />
          <circle cx="30" cy="55" r="5" fill="#cbd5e1" />
          <circle cx="94" cy="55" r="12" fill="#1e293b" />
          <circle cx="94" cy="55" r="5" fill="#cbd5e1" />
          <rect x="108" y="30" width="12" height="9" rx="4" fill="#ff3b30" />
          <circle cx="122" cy="34" r="10" fill="#ff3b30" opacity="0.22" />
        </g>
      </template>

      <!-- ───────── Dos ciclistas: encuentro ───────── -->
      <template v-else-if="mode === 'encounter'">
        <line :x1="meetX" y1="132" :x2="meetX" y2="366" stroke="#0f6b64" stroke-width="3" stroke-dasharray="6 8" opacity="0.55" />
        <circle :cx="meetX" cy="132" r="7" fill="#0f6b64" />
        <text :x="meetX" y="122" text-anchor="middle" class="scene-label">punto de encuentro</text>

        <g :transform="`translate(${leftRiderX} 364) scale(0.86)`">
          <line x1="-34" y1="20" x2="-8" y2="20" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7" />
          <circle cx="18" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
          <circle cx="66" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
          <path d="M18 38 L36 16 L52 38 Z M36 16 L58 38 M52 38 L66 38" fill="none" stroke="#0f6b64" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="54" cy="-4" r="9" fill="#ffb38a" />
          <path d="M48 -3 L62 -3 L56 12 L42 14 Z" fill="#ff7a3d" />
        </g>
        <g :transform="`translate(${rightRiderX} 364) scale(-0.86 0.86)`">
          <line x1="-34" y1="20" x2="-8" y2="20" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7" />
          <circle cx="18" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
          <circle cx="66" cy="38" r="15" fill="none" stroke="#14313f" stroke-width="5" />
          <path d="M18 38 L36 16 L52 38 Z M36 16 L58 38 M52 38 L66 38" fill="none" stroke="#0f6b64" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="54" cy="-4" r="9" fill="#ffb38a" />
          <path d="M48 -3 L62 -3 L56 12 L42 14 Z" fill="#e85d22" />
        </g>

        <g class="scene-label">
          <text :x="leftRiderX + 38" y="337" text-anchor="middle">v₁ = {{ f(values.v1, 1) }} m/s →</text>
          <text :x="rightRiderX - 38" y="337" text-anchor="middle">← v₂ = {{ f(values.v2, 1) }} m/s</text>
        </g>
      </template>

      <!-- ───────── Avión: frenado en pista ───────── -->
      <template v-else-if="mode === 'plane'">
        <g opacity="0.65" fill="#e2e8f0">
          <rect x="108" y="380" width="10" height="40" />
          <rect x="128" y="380" width="10" height="40" />
          <rect x="148" y="380" width="10" height="40" />
          <rect x="680" y="380" width="10" height="40" />
          <rect x="700" y="380" width="10" height="40" />
          <rect x="720" y="380" width="10" height="40" />
        </g>
        <text x="80" y="342" class="scene-label">aterriza</text>
        <line x1="80" y1="350" x2="80" y2="454" stroke="#ffffff" stroke-width="4" opacity="0.7" />
        <text :x="Math.min(planeX + 60, 650)" y="342" text-anchor="middle" class="scene-label scene-label--strong">recorre {{ f(values.distancia) }} m</text>
        <line x1="80" y1="350" :x2="planeX + 60" y2="350" stroke="#ff6b2c" stroke-width="5" stroke-linecap="round" opacity="0.9" />

        <g :transform="`translate(${planeX} 354)`">
          <ellipse cx="62" cy="58" rx="68" ry="6" fill="#0f172a" opacity="0.22" />
          <!-- ala trasera -->
          <path d="M8 12 L-4 -8 H12 L28 12 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" />
          <!-- fuselaje -->
          <path d="M0 24 Q4 10 26 10 H96 Q116 12 128 28 V40 H24 Q6 40 0 24 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5" />
          <!-- franja -->
          <rect x="22" y="32" width="92" height="6" fill="#1ab394" />
          <!-- morro -->
          <path d="M128 28 Q134 34 128 40 Z" fill="#0f6b64" />
          <!-- cabina -->
          <path d="M96 14 Q110 15 118 24 H96 Z" fill="#7dd3fc" />
          <!-- ventanillas -->
          <g fill="#7dd3fc">
            <circle cx="34" cy="22" r="3.2" />
            <circle cx="46" cy="22" r="3.2" />
            <circle cx="58" cy="22" r="3.2" />
            <circle cx="70" cy="22" r="3.2" />
            <circle cx="82" cy="22" r="3.2" />
          </g>
          <!-- ala principal -->
          <path d="M44 26 L86 26 L104 50 H62 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" />
          <!-- motor -->
          <rect x="68" y="38" width="26" height="14" rx="7" fill="#0f6b64" />
          <circle cx="40" cy="50" r="7" fill="#1e293b" />
          <circle cx="100" cy="50" r="8" fill="#1e293b" />
          <circle cx="40" cy="50" r="2.8" fill="#cbd5e1" />
          <circle cx="100" cy="50" r="3" fill="#cbd5e1" />
        </g>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.road-visual {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #74c2ee 0%, #c8e9f9 65%, #7cc283 65%, #6fb877 100%);
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  font-family: var(--font-sans);
}

text {
  font-family: var(--font-sans);
}

.hud-line1 {
  fill: #14313f;
  font-size: 25px;
  font-weight: 800;
}

.hud-line2 {
  fill: #526275;
  font-size: 21px;
  font-weight: 600;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 29px;
  font-weight: 800;
}

.scene-label {
  fill: #14313f;
  font-size: 20px;
  font-weight: 700;
}

.scene-label--strong {
  fill: #0b5f56;
  font-weight: 800;
}

.road-rider {
  animation-name: ride;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}

@keyframes ride {
  0% {
    transform: translateX(0);
    opacity: 0;
  }
  8% {
    opacity: 1;
  }
  92% {
    opacity: 1;
  }
  100% {
    transform: translateX(486px);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .road-rider {
    animation: none;
    transform: translateX(230px);
  }
}
</style>
