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
  if (props.mode === 'heat') {
    return [`m = ${f(props.values.masa, 1)} kg`, `de ${f(props.values.ti)} °C a ${f(props.values.tf)} °C`]
  }
  return [`t = ${f(props.values.tc)} °C`, 'T(K) = t(°C) + 273']
})

const bubbleText = computed(() =>
  props.mode === 'heat' ? `Q = ${f(props.result.q, 2)} kJ` : `T = ${f(props.result.tk)} K`,
)

const ariaLabel = computed(() => {
  if (props.mode === 'heat') {
    return `Un recipiente con ${f(props.values.masa, 1)} kilogramos de agua se calienta de ${f(props.values.ti)} a ${f(props.values.tf)} grados Celsius; necesita ${f(props.result.q, 2)} kilojulios.`
  }
  return `Termómetro comparado: ${f(props.values.tc)} grados Celsius equivalen a ${f(props.result.tk)} kelvin.`
})

// Mezcla de color entre agua fría y caliente según la temperatura final.
const liquidColor = computed(() => {
  const t = clamp(props.values.tf / 100, 0, 1)
  const from = [101, 185, 230]
  const to = [255, 134, 84]
  const mix = from.map((c, i) => Math.round(c + (to[i] - c) * t))
  return `rgb(${mix.join(',')})`
})
const liquidHeight = computed(() => clamp(0.28 + (props.values.masa / 10) * 0.62, 0.25, 0.9) * 186)
const liquidY = computed(() => 390 - liquidHeight.value)
const thermoFrac = computed(() => clamp(props.values.tf / 100, 0, 1))
const thermoY = computed(() => 362 - thermoFrac.value * 198)
const thermoHeight = computed(() => 198 * thermoFrac.value + 12)
const thermoColor = computed(() => {
  const t = clamp(props.values.tf / 100, 0, 1)
  return t > 0.55 ? '#ff6b2c' : '#2f9fd6'
})

// Escalas Celsius / kelvin
const kelvinFrac = computed(() => clamp((props.values.tc + 273) / 773, 0, 1))
const kelvinFill = computed(() => kelvinFrac.value * 102)
</script>

<template>
  <div class="thermal-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="thermal-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#eff9fc" />
          <stop offset="0.78" stop-color="#dceff5" />
          <stop offset="1" stop-color="#cfe4eb" />
        </linearGradient>
        <linearGradient id="thermal-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.85" />
          <stop offset="1" stop-color="#e3f2f8" stop-opacity="0.55" />
        </linearGradient>
        <marker id="thermal-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#0f6b64" />
        </marker>
      </defs>

      <rect width="800" height="500" fill="url(#thermal-bg)" />
      <rect y="414" width="800" height="86" fill="#c9dfe8" />
      <line x1="0" y1="414" x2="800" y2="414" stroke="#aac8d4" stroke-width="3" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="348" height="74" rx="18" fill="#ffffff" fill-opacity="0.92" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Calor para calentar agua ───────── -->
      <template v-if="mode === 'heat'">
        <!-- Mechero -->
        <g>
          <rect x="336" y="404" width="68" height="22" rx="8" fill="#64748b" />
          <path d="M370 406 C346 396 350 382 370 360 C390 382 394 396 370 406 Z" fill="#ff8a3d" />
          <path d="M370 404 C358 398 361 389 370 378 C379 389 382 398 370 404 Z" fill="#ffd166" />
        </g>
        <!-- Vaso de precipitados -->
        <path d="M256 176 V386 Q256 406 276 406 H464 Q484 406 484 386 V176" fill="url(#thermal-glass)" stroke="#8aa6b5" stroke-width="5" stroke-linejoin="round" />
        <path d="M246 176 H494" stroke="#7d9aaa" stroke-width="8" stroke-linecap="round" />
        <!-- agua -->
        <rect x="264" :y="liquidY" width="212" :height="liquidHeight + 8" rx="14" :fill="liquidColor" opacity="0.86" />
        <ellipse cx="370" :cy="liquidY + 2" rx="106" ry="9" :fill="liquidColor" opacity="0.95" />
        <g fill="#ffffff" opacity="0.45">
          <circle cx="312" :cy="liquidY + 42" r="8" />
          <circle cx="396" :cy="liquidY + 68" r="6" />
          <circle cx="438" :cy="liquidY + 34" r="5" />
          <circle cx="344" :cy="liquidY + 96" r="5" />
        </g>
        <!-- marcas del vaso -->
        <g stroke="#5f7d8d" stroke-width="3" stroke-linecap="round" opacity="0.6">
          <line x1="440" y1="376" x2="464" y2="376" />
          <line x1="440" y1="336" x2="470" y2="336" />
          <line x1="440" y1="296" x2="464" y2="296" />
          <line x1="440" y1="256" x2="470" y2="256" />
          <line x1="440" y1="216" x2="464" y2="216" />
        </g>
        <text x="370" y="458" text-anchor="middle" class="scene-label">agua · m = {{ f(values.masa, 1) }} kg</text>

        <!-- Termómetro -->
        <rect x="556" y="154" width="26" height="216" rx="13" fill="#ffffff" stroke="#9fb6c3" stroke-width="4" />
        <rect x="561" :y="thermoY" width="16" :height="thermoHeight" rx="8" :fill="thermoColor" />
        <circle cx="569" cy="382" r="24" fill="#ffffff" stroke="#9fb6c3" stroke-width="4" />
        <circle cx="569" cy="382" r="17" :fill="thermoColor" />
        <g stroke="#6b8796" stroke-width="3" stroke-linecap="round">
          <line x1="606" y1="164" x2="624" y2="164" />
          <line x1="606" y1="214" x2="618" y2="214" />
          <line x1="606" y1="264" x2="624" y2="264" />
          <line x1="606" y1="314" x2="618" y2="314" />
          <line x1="606" y1="362" x2="624" y2="362" />
        </g>
        <g class="axis-label">
          <text x="634" y="171">100 °C</text>
          <text x="628" y="221">75 °C</text>
          <text x="628" y="271">50 °C</text>
          <text x="628" y="321">25 °C</text>
          <text x="634" y="369">0 °C</text>
        </g>
        <circle cx="569" :cy="thermoY + 8" r="7" fill="#ffffff" stroke="#14313f" stroke-width="2.5" />
      </template>

      <!-- ───────── Escalas Celsius y kelvin ───────── -->
      <template v-else>
        <!-- tarjeta Celsius -->
        <rect x="64" y="140" width="286" height="264" rx="24" fill="#ffffff" fill-opacity="0.92" />
        <text x="207" y="180" text-anchor="middle" class="card-kicker">ESCALA CELSIUS</text>
        <rect x="193" y="200" width="28" height="116" rx="14" fill="#e5eef3" stroke="#b6ccd7" stroke-width="3" />
        <rect x="197" :y="316 - kelvinFill" width="20" :height="kelvinFill" rx="10" fill="#ff8a54" />
        <circle cx="207" cy="324" r="20" fill="#ffffff" stroke="#b6ccd7" stroke-width="3" />
        <circle cx="207" cy="324" r="14" fill="#ff8a54" />
        <text x="207" y="380" text-anchor="middle" class="card-value">{{ f(values.tc) }} °C</text>

        <!-- tarjeta kelvin -->
        <rect x="450" y="140" width="286" height="264" rx="24" fill="#ffffff" fill-opacity="0.92" />
        <text x="593" y="180" text-anchor="middle" class="card-kicker">ESCALA KELVIN</text>
        <rect x="579" y="200" width="28" height="116" rx="14" fill="#e5eef3" stroke="#b6ccd7" stroke-width="3" />
        <rect x="583" :y="316 - kelvinFill" width="20" :height="kelvinFill" rx="10" fill="#1ab394" />
        <circle cx="593" cy="324" r="20" fill="#ffffff" stroke="#b6ccd7" stroke-width="3" />
        <circle cx="593" cy="324" r="14" fill="#1ab394" />
        <text x="593" y="380" text-anchor="middle" class="card-value card-value--teal">{{ f(result.tk) }} K</text>

        <!-- flecha +273 -->
        <line x1="356" y1="264" x2="446" y2="264" stroke="#0f6b64" stroke-width="6" stroke-linecap="round" marker-end="url(#thermal-arrow)" />
        <text x="400" y="246" text-anchor="middle" class="plus-label">+ 273</text>
        <text x="400" y="294" text-anchor="middle" class="plus-sub">y al revés, − 273</text>

        <!-- pie -->
        <g transform="translate(258 428)">
          <rect width="284" height="42" rx="16" fill="#14313f" fill-opacity="0.9" />
          <text x="142" y="28" text-anchor="middle" class="footer-pill">0 K = −273 °C · cero absoluto</text>
        </g>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.thermal-visual {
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
  font-size: 22px;
  font-weight: 700;
}

.axis-label text {
  fill: #526275;
  font-size: 18px;
  font-weight: 600;
}

.card-kicker {
  fill: #0b6f5f;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.card-value {
  fill: #14313f;
  font-size: 40px;
  font-weight: 800;
}

.card-value--teal {
  fill: #0b6f5f;
}

.plus-label {
  fill: #0f6b64;
  font-size: 27px;
  font-weight: 800;
}

.plus-sub {
  fill: #64748b;
  font-size: 15px;
  font-weight: 600;
}

.footer-pill {
  fill: #e2f8f4;
  font-size: 18px;
  font-weight: 700;
}
</style>
