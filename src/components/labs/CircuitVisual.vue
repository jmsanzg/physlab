<script setup>
import { computed } from 'vue'
import { formatDecimal as f } from '../../lib/format.js'

const props = defineProps({
  mode: { type: String, default: 'ohm' },
  values: { type: Object, required: true },
  result: { type: Object, required: true },
  config: { type: Object, default: () => ({}) },
})

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

const dotCount = 10
const dotDuration = computed(() =>
  clamp(10 / Math.max(props.result.i * 20, 1), 0.7, 4.5),
)

const ariaLabel = computed(
  () =>
    `Circuito con una pila de ${f(props.values.voltaje, 1)} voltios y una resistencia de ${f(props.values.resistencia)} ohmios. Circula una intensidad de ${f(props.result.i, 3)} amperios.`,
)
</script>

<template>
  <div class="circuit-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="circuit-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f2fafc" />
          <stop offset="1" stop-color="#d9ecf3" />
        </linearGradient>
        <pattern id="circuit-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0 H0 V40" fill="none" stroke="#c9dde8" stroke-width="1" />
        </pattern>
        <path id="circuit-path" d="M 170 180 H 630 V 350 H 170 Z" />
      </defs>

      <rect width="800" height="500" fill="url(#circuit-bg)" />
      <rect width="800" height="500" fill="url(#circuit-grid)" opacity="0.55" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="342" height="74" rx="18" fill="#ffffff" fill-opacity="0.93" />
        <text x="22" y="32" class="hud-line1">Ley de Ohm: V = I · R</text>
        <text x="22" y="59" class="hud-line2">La corriente son cargas en movimiento</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">I = {{ f(result.i, 3) }} A</text>
      </g>

      <!-- cable -->
      <path d="M 170 180 H 630 V 350 H 170 Z" fill="none" stroke="#334155" stroke-width="8" stroke-linejoin="round" />
      <circle cx="170" cy="180" r="7" fill="#334155" />
      <circle cx="630" cy="180" r="7" fill="#334155" />
      <circle cx="630" cy="350" r="7" fill="#334155" />
      <circle cx="170" cy="350" r="7" fill="#334155" />

      <!-- cargas en movimiento por el circuito -->
      <g>
        <circle
          v-for="index in dotCount"
          :key="index"
          r="6.5"
          fill="#ffb340"
          stroke="#ffffff"
          stroke-width="1.5"
        >
          <animateMotion
            :dur="`${dotDuration}s`"
            :begin="`${-(index - 1) * (dotDuration / dotCount)}s`"
            repeatCount="indefinite"
          >
            <mpath href="#circuit-path" />
          </animateMotion>
        </circle>
      </g>

      <!-- pila (lado inferior) -->
      <g>
        <rect x="342" y="314" width="116" height="62" rx="14" fill="#1ab394" stroke="#ffffff" stroke-width="4" />
        <rect x="410" y="288" width="36" height="30" rx="6" fill="#1ab394" stroke="#ffffff" stroke-width="4" />
        <text x="362" y="342" text-anchor="middle" class="battery-sign">−</text>
        <text x="438" y="342" text-anchor="middle" class="battery-sign">+</text>
        <text x="400" y="366" text-anchor="middle" class="battery-text">V = {{ f(values.voltaje, 1) }} V</text>
      </g>

      <!-- resistencia (lado superior) -->
      <g>
        <rect x="468" y="158" width="104" height="44" rx="10" fill="#fff7ed" stroke="#d6c4a8" stroke-width="4" />
        <path
          d="M 478 180 L 486 166 L 496 194 L 506 166 L 516 194 L 526 166 L 536 194 L 546 166 L 556 194 L 562 180"
          fill="none"
          stroke="#14313f"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <text x="520" y="140" text-anchor="middle" class="component-label">R = {{ f(values.resistencia) }} Ω</text>
      </g>

      <!-- etiquetas de flujo -->
      <g class="flow-label">
        <text x="400" y="236" text-anchor="middle">la intensidad depende de V y de R</text>
        <text x="400" y="432" text-anchor="middle">I = V ÷ R = {{ f(values.voltaje, 1) }} V ÷ {{ f(values.resistencia) }} Ω = {{ f(result.i, 3) }} A</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.circuit-visual {
  width: 100%;
  height: 100%;
  background: #e8f4f8;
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
  font-size: 19px;
  font-weight: 600;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 28px;
  font-weight: 800;
}

.battery-sign {
  fill: #ffffff;
  font-size: 26px;
  font-weight: 800;
}

.battery-text {
  fill: #ffffff;
  font-size: 22px;
  font-weight: 800;
}

.component-label {
  fill: #14313f;
  font-size: 24px;
  font-weight: 800;
}

.flow-label text {
  fill: #45616f;
  font-size: 19px;
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  animateMotion {
    display: none;
  }
}
</style>
