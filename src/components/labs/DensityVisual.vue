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
  const c = props.config
  if (props.mode === 'density') {
    return [`m = ${f(v.masa, 1)} ${c.massUnit}`, `V = ${f(v.volumen, 1)} ${c.volumeUnit}`]
  }
  if (props.mode === 'mass') {
    return [`d = ${f(v.densidad, 1)} ${c.densityUnit}`, `V = ${f(v.volumen, 1)} ${c.volumeUnit}`]
  }
  return [`V = ${f(v.volumen, 1)} ${c.volumeUnit}`, '1 L = 1 dm³ = 1000 cm³']
})

const bubbleText = computed(() => {
  const c = props.config
  if (props.mode === 'density') return `d = ${f(props.result.d, 2)} ${c.densityUnit}`
  if (props.mode === 'mass') return `m = ${f(props.result.masa, 2)} ${c.massUnit}`
  return `${f(props.result.vcm3, 0)} ${c.cubicUnit}`
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  const c = props.config
  if (props.mode === 'density') {
    return `Un bloque de ${f(v.masa, 1)} ${c.massUnit} y volumen ${f(v.volumen, 1)} ${c.volumeUnit} tiene una densidad de ${f(r.d, 2)} ${c.densityUnit}.`
  }
  if (props.mode === 'mass') {
    return `Un cuerpo de densidad ${f(v.densidad, 1)} ${c.densityUnit} y volumen ${f(v.volumen, 1)} ${c.volumeUnit} tiene una masa de ${f(r.masa, 2)} ${c.massUnit}.`
  }
  return `Una jarra con ${f(v.volumen, 1)} litros contiene ${f(r.vcm3, 0)} centímetros cúbicos.`
})

// Mezcla de color para dar volumen al bloque.
function shade(hex, factor) {
  const value = String(hex || '#aebdca').replace('#', '')
  const n = parseInt(value.length === 3 ? value.replace(/./g, '$&$&') : value, 16)
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    clamp(Math.round(c * factor), 0, 255),
  )
  return `rgb(${rgb.join(',')})`
}

const block = computed(() => {
  const s = 76 + Math.cbrt(clamp(props.values.volumen / (props.config.maxVolume || 500), 0.02, 1)) * 74
  const w = s * 0.72
  const h = s * 0.78
  const dx = s * 0.24
  const dy = s * 0.18
  const x = 330 - w / 2
  const base = 358
  const top = base - h
  const color = props.config.blockColor || '#aebdca'
  return {
    w,
    h,
    dx,
    dy,
    front: { x, y: top, w, h },
    topPoints: `${x},${top} ${x + dx},${top - dy} ${x + w + dx},${top - dy} ${x + w},${top}`,
    sidePoints: `${x + w},${top} ${x + w + dx},${top - dy} ${x + w + dx},${base - dy} ${x + w},${base}`,
    frontColor: color,
    topColor: shade(color, 1.22),
    sideColor: shade(color, 0.8),
  }
})

const displayMass = computed(() => {
  const c = props.config
  if (props.mode === 'density') return `${f(props.values.masa, 1)} ${c.massUnit}`
  return `${f(props.result.masa, 2)} ${c.massUnit}`
})

// Jarra de volumen
const jugFrac = computed(() => clamp(props.values.volumen / (props.config.maxVolume || 20), 0.04, 0.92))
const jugFill = computed(() => jugFrac.value * 218)
const jugY = computed(() => 396 - jugFill.value)
const ticks = computed(() =>
  [0.25, 0.5, 0.75, 1].map((t) => ({
    y: 396 - t * 218,
    label: `${f(t * (props.config.maxVolume || 20), 1)} L`,
  })),
)
</script>

<template>
  <div class="density-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="density-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f2fafc" />
          <stop offset="0.78" stop-color="#e0f0f5" />
          <stop offset="1" stop-color="#cfe4eb" />
        </linearGradient>
        <linearGradient id="density-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8fd6f2" />
          <stop offset="1" stop-color="#4ba6d8" />
        </linearGradient>
        <linearGradient id="density-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.9" />
          <stop offset="1" stop-color="#e1f0f6" stop-opacity="0.55" />
        </linearGradient>
      </defs>

      <rect width="800" height="500" fill="url(#density-bg)" />
      <rect y="414" width="800" height="86" fill="#c9dfe8" />
      <line x1="0" y1="414" x2="800" y2="414" stroke="#aac8d4" stroke-width="3" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="336" height="74" rx="18" fill="#ffffff" fill-opacity="0.92" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Bloque sobre balanza (densidad / masa) ───────── -->
      <template v-if="mode === 'density' || mode === 'mass'">
        <ellipse cx="330" cy="420" rx="150" ry="11" fill="#0f172a" opacity="0.13" />
        <!-- balanza -->
        <rect x="194" y="378" width="272" height="44" rx="15" fill="#334155" />
        <rect x="240" y="386" width="180" height="28" rx="8" fill="#0f2f38" />
        <text x="330" y="406" text-anchor="middle" class="scale-text">m = {{ displayMass }}</text>
        <rect x="178" y="358" width="304" height="18" rx="9" fill="#cbd5e1" />
        <rect x="178" y="358" width="304" height="6" rx="3" fill="#e2e8f0" />

        <!-- bloque cúbico -->
        <g>
          <polygon :points="block.topPoints" :fill="block.topColor" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2" />
          <polygon :points="block.sidePoints" :fill="block.sideColor" />
          <rect :x="block.front.x" :y="block.front.y" :width="block.front.w" :height="block.front.h" :fill="block.frontColor" />
          <line
            :x1="block.front.x"
            :y1="block.front.y + 8"
            :x2="block.front.x + block.front.w"
            :y2="block.front.y + 8"
            stroke="#ffffff"
            stroke-opacity="0.35"
            stroke-width="3"
          />
        </g>

        <!-- etiquetas bajo el bloque -->
        <text x="330" y="466" text-anchor="middle" class="scene-label">
          <template v-if="mode === 'density'">
            {{ f(values.volumen, 1) }} {{ config.volumeUnit }} de volumen
          </template>
          <template v-else>
            {{ f(values.volumen, 1) }} {{ config.volumeUnit }} · densidad {{ f(values.densidad, 1) }} {{ config.densityUnit }}
          </template>
        </text>
      </template>

      <!-- ───────── Jarra: litros a cm³ ───────── -->
      <template v-else>
        <ellipse cx="392" cy="408" rx="124" ry="10" fill="#0f172a" opacity="0.12" />
        <path d="M282 150 V390 Q282 404 298 404 H482 Q498 404 498 390 V150" fill="url(#density-glass)" stroke="#8aa6b5" stroke-width="5" />
        <path d="M272 150 H508" stroke="#7d9aaa" stroke-width="8" stroke-linecap="round" />
        <rect x="290" :y="jugY" width="200" :height="jugFill + 6" rx="12" fill="url(#density-water)" opacity="0.9" />
        <ellipse cx="390" :cy="jugY + 2" rx="100" ry="8" fill="#8fd6f2" opacity="0.95" />
        <g stroke="#4b6b7c" stroke-width="3.5" stroke-linecap="round" opacity="0.8">
          <line v-for="tick in ticks" :key="tick.label" x1="462" :y1="tick.y" x2="488" :y2="tick.y" />
          <line x1="474" y1="396" x2="488" y2="396" />
        </g>
        <g class="axis-label">
          <text v-for="tick in ticks" :key="tick.label" x="512" :y="tick.y + 6">{{ tick.label }}</text>
          <text x="512" y="402">0 L</text>
        </g>
        <text x="390" y="452" text-anchor="middle" class="scene-label">
          {{ f(values.volumen, 1) }} L de agua
        </text>
        <g transform="translate(604 196)">
          <rect width="150" height="92" rx="18" fill="#ffffff" fill-opacity="0.9" />
          <text x="75" y="36" text-anchor="middle" class="cube-card-title">1 L = 1 dm³</text>
          <text x="75" y="70" text-anchor="middle" class="cube-card-text">= 1000 cm³</text>
        </g>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.density-visual {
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
  font-size: 27px;
  font-weight: 800;
}

.scale-text {
  fill: #a7f3e8;
  font-size: 22px;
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

.cube-card-title {
  fill: #14313f;
  font-size: 24px;
  font-weight: 800;
}

.cube-card-text {
  fill: #0b6f5f;
  font-size: 24px;
  font-weight: 800;
}
</style>
