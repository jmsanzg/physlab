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
    case 'kinetic':
      return [`m = ${f(v.masa, 1)} kg`, `v = ${f(v.velocidad, 1)} m/s`]
    case 'potential':
      return [`m = ${f(v.masa, 1)} kg`, `h = ${f(v.altura, 1)} m`]
    case 'maxheight':
      return [`m = ${f(v.masa, 1)} kg`, `v₀ = ${f(v.v0)} m/s`]
    default:
      return []
  }
})

const bubbleText = computed(() => {
  switch (props.mode) {
    case 'kinetic':
      return `Ec = ${f(props.result.ec, 2)} J`
    case 'potential':
      return `Ep = ${f(props.result.ep, 2)} J`
    case 'maxheight':
      return `h = ${f(props.result.h, 2)} m`
    default:
      return ''
  }
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  switch (props.mode) {
    case 'kinetic':
      return `Una pelota de ${f(v.masa, 1)} kilogramos se mueve a ${f(v.velocidad, 1)} metros por segundo con una energía cinética de ${f(r.ec, 2)} julios.`
    case 'potential':
      return `Un libro de ${f(v.masa, 1)} kilogramos está a ${f(v.altura, 1)} metros de altura con una energía potencial de ${f(r.ep, 2)} julios.`
    case 'maxheight':
      return `Un balón lanzado hacia arriba a ${f(v.v0)} metros por segundo alcanza una altura máxima de ${f(r.h, 2)} metros.`
    default:
      return 'Escena de energía'
  }
})

// Movimiento de la pelota (energía cinética)
const moveDuration = computed(() => clamp(18 / Math.max(props.values.velocidad, 0.5), 0.7, 8))
const isStill = computed(() => props.values.velocidad < 0.05)

// Posición del libro (energía potencial)
const shelfY = computed(() => 388 - clamp(props.values.altura / 10, 0.04, 1) * 224)
const heightLabelY = computed(() => (380 + shelfY.value) / 2)

// Lanzamiento vertical (altura máxima)
const risePx = computed(() => clamp(props.result.h / 85, 0.06, 1) * 248)
const launchDuration = computed(() => clamp((2 * props.values.v0) / 9.8, 1.2, 8))
const apexCenterY = computed(() => 362 - risePx.value)
</script>

<template>
  <div class="energy-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="energy-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7ac8ef" />
          <stop offset="0.72" stop-color="#d4eefb" />
          <stop offset="1" stop-color="#eaf8fe" />
        </linearGradient>
        <linearGradient id="energy-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#97d39a" />
          <stop offset="1" stop-color="#72bd7e" />
        </linearGradient>
        <radialGradient id="energy-ball" cx="34%" cy="28%" r="78%">
          <stop offset="0" stop-color="#ffc29e" />
          <stop offset="0.48" stop-color="#ff7a3d" />
          <stop offset="1" stop-color="#df4b10" />
        </radialGradient>
        <marker id="energy-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="20" markerHeight="20" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#0b6f5f" />
        </marker>
        <marker id="energy-arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="20" markerHeight="20" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ff6b2c" />
        </marker>
      </defs>

      <rect width="800" height="392" fill="url(#energy-sky)" />
      <circle cx="470" cy="68" r="25" fill="#fff4c9" opacity="0.9" />
      <circle cx="470" cy="68" r="38" fill="#fff4c9" opacity="0.22" />
      <g fill="#ffffff" opacity="0.75">
        <ellipse cx="360" cy="124" rx="40" ry="12" />
        <ellipse cx="386" cy="116" rx="22" ry="10" />
        <ellipse cx="92" cy="148" rx="34" ry="10" />
      </g>
      <path d="M0 330 Q130 292 270 322 T540 316 T800 330 V395 H0 Z" fill="#8ccf97" opacity="0.7" />
      <rect y="390" width="800" height="110" fill="url(#energy-ground)" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="300" height="74" rx="18" fill="#ffffff" fill-opacity="0.9" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Energía cinética ───────── -->
      <template v-if="mode === 'kinetic'">
        <rect x="70" y="392" width="660" height="26" rx="13" fill="#3d4b5c" opacity="0.85" />
        <line x1="100" y1="405" x2="700" y2="405" stroke="#f8fafc" stroke-width="4" stroke-dasharray="24 24" opacity="0.7" />
        <g transform="translate(0 0)">
          <g
            class="kinetic-mover"
            :class="{ 'is-still': isStill }"
            :style="isStill ? {} : { animationDuration: `${moveDuration}s` }"
          >
            <ellipse cx="170" cy="391" rx="34" ry="8" fill="#0f172a" opacity="0.2" />
            <g stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.8">
              <line x1="92" y1="330" x2="122" y2="330" />
              <line x1="78" y1="350" x2="116" y2="350" />
              <line x1="98" y1="370" x2="124" y2="370" />
            </g>
            <circle cx="170" cy="350" r="29" fill="url(#energy-ball)" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.5" />
            <ellipse cx="160" cy="339" rx="8" ry="5" fill="#ffffff" opacity="0.55" transform="rotate(-28 160 339)" />
          </g>
        </g>
        <text x="400" y="474" text-anchor="middle" class="scene-label">
          velocidad v = {{ f(values.velocidad, 1) }} m/s · la energía crece con v²
        </text>
      </template>

      <!-- ───────── Energía potencial ───────── -->
      <template v-else-if="mode === 'potential'">
        <ellipse cx="414" cy="397" rx="122" ry="10" fill="#0f172a" opacity="0.13" />
        <!-- estantería a la altura h -->
        <rect x="284" :y="shelfY" width="268" height="15" rx="6" fill="#9b6b43" />
        <rect x="284" :y="shelfY" width="268" height="6" rx="3" fill="#b88455" />
        <!-- libros -->
        <g :transform="`translate(72 ${shelfY})`">
          <rect x="278" y="-72" width="24" height="72" rx="3" fill="#0f6b64" />
          <rect x="304" y="-86" width="28" height="86" rx="3" fill="#ff7a3d" />
          <rect x="334" y="-64" width="22" height="64" rx="3" fill="#f2c14e" />
          <rect x="358" y="-78" width="26" height="78" rx="3" fill="#5b8fd6" />
          <rect x="386" y="-58" width="24" height="58" rx="3" fill="#7a5bb5" />
          <rect x="310" y="-71" width="16" height="5" rx="2" fill="#ffffff" opacity="0.75" />
          <rect x="363" y="-64" width="16" height="5" rx="2" fill="#ffffff" opacity="0.75" />
        </g>
        <!-- regla de altura -->
        <line x1="596" y1="392" x2="596" :y2="shelfY + 4" stroke="#0b6f5f" stroke-width="4" stroke-linecap="round" marker-start="url(#energy-arrow)" marker-end="url(#energy-arrow)" />
        <line x1="566" y1="392" x2="770" y2="392" stroke="#ffffff" stroke-width="4" stroke-dasharray="4 8" opacity="0.8" />
        <line x1="578" :y1="shelfY + 4" x2="622" :y2="shelfY + 4" stroke="#0b6f5f" stroke-width="3" stroke-dasharray="4 6" opacity="0.7" />
        <g :transform="`translate(642 ${heightLabelY - 22})`">
          <rect width="132" height="46" rx="16" fill="#ffffff" fill-opacity="0.9" />
          <text x="66" y="31" text-anchor="middle" class="scene-pill">h = {{ f(values.altura, 1) }} m</text>
        </g>
        <text x="414" y="462" text-anchor="middle" class="scene-label">más altura → más energía almacenada</text>
      </template>

      <!-- ───────── Altura máxima de un balón ───────── -->
      <template v-else-if="mode === 'maxheight'">
        <!-- trayectoria -->
        <line x1="300" y1="384" x2="300" :y2="apexCenterY - 32" stroke="#0b6f5f" stroke-width="3.5" stroke-dasharray="6 9" stroke-linecap="round" opacity="0.55" />
        <!-- línea de altura máxima -->
        <line x1="288" :y1="apexCenterY" x2="490" :y2="apexCenterY" stroke="#0f6b64" stroke-width="3" stroke-dasharray="4 8" opacity="0.55" />
        <g :transform="`translate(502 ${apexCenterY - 23})`">
          <rect width="196" height="46" rx="16" fill="#ffffff" fill-opacity="0.9" />
          <text x="98" y="31" text-anchor="middle" class="scene-pill">h máx = {{ f(result.h, 2) }} m</text>
        </g>
        <!-- flecha de lanzamiento -->
        <line x1="372" y1="384" x2="372" y2="330" stroke="#ff6b2c" stroke-width="8" stroke-linecap="round" marker-end="url(#energy-arrow-orange)" />
        <text x="390" y="364" class="arrow-label">v₀ = {{ f(values.v0) }} m/s</text>
        <!-- balón animado -->
        <g transform="translate(300 362)">
          <g class="launch-ball" :style="{ '--rise': `-${risePx}px`, animationDuration: `${launchDuration}s` }">
            <ellipse cx="0" cy="30" rx="28" ry="8" fill="#0f172a" opacity="0.2" />
            <circle cx="0" cy="0" r="25" fill="url(#energy-ball)" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.5" />
            <ellipse cx="-8" cy="-9" rx="7" ry="4.5" fill="#ffffff" opacity="0.55" transform="rotate(-28 -8 -9)" />
          </g>
        </g>
        <g transform="translate(642 104)">
          <rect width="132" height="38" rx="14" fill="#ffffff" fill-opacity="0.9" />
          <text x="66" y="26" text-anchor="middle" class="scene-pill scene-pill--small">Ec = {{ f(result.e, 1) }} J</text>
        </g>
        <text x="300" y="462" text-anchor="middle" class="scene-label">toda la energía cinética se convierte en potencial</text>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.energy-visual {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #7ac8ef 0%, #d4eefb 72%, #72bd7e 72%, #72bd7e 100%);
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
  font-size: 22px;
  font-weight: 600;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 29px;
  font-weight: 800;
}

.scene-label {
  fill: #14313f;
  font-size: 21px;
  font-weight: 700;
}

.scene-pill {
  fill: #0b5f56;
  font-size: 24px;
  font-weight: 800;
}

.scene-pill--small {
  font-size: 19px;
}

.arrow-label {
  fill: #b5410d;
  font-size: 23px;
  font-weight: 800;
}

.kinetic-mover {
  animation-name: roll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}

.kinetic-mover.is-still {
  animation: none;
}

@keyframes roll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(440px);
  }
}

.launch-ball {
  animation-name: lift;
  animation-iteration-count: infinite;
  animation-fill-mode: both;
  will-change: transform;
}

@keyframes lift {
  0% {
    transform: translateY(0);
    animation-timing-function: ease-out;
  }
  50% {
    transform: translateY(var(--rise));
    animation-timing-function: ease-in;
  }
  100% {
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .kinetic-mover {
    animation: none;
    transform: translateX(240px);
  }

  .launch-ball {
    animation: none;
    transform: translateY(calc(var(--rise) / 2));
  }
}
</style>
