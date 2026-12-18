<script setup>
import { computed } from 'vue'

const props = defineProps({
  cx: { type: Number, required: true },
  top: { type: Number, default: 172 },
  width: { type: Number, default: 210 },
  height: { type: Number, default: 218 },
  fill: { type: Number, default: 0.5 },
  liquidColor: { type: String, default: '#bfe6f8' },
  dotCount: { type: Number, default: 0 },
  accentCount: { type: Number, default: -1 },
  dotColor: { type: String, default: '#ff8a54' },
  baseDotColor: { type: String, default: '#d8c7a9' },
  title: { type: String, default: '' },
  value: { type: String, default: '' },
  caption: { type: String, default: '' },
})

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

const bottom = computed(() => props.top + props.height)
const x0 = computed(() => props.cx - props.width / 2)
const x1 = computed(() => props.cx + props.width / 2)
const frac = computed(() => clamp(props.fill, 0.04, 0.96))
const liquidArea = computed(() => props.height * 0.84)
const liquidHeight = computed(() => frac.value * liquidArea.value)
const liquidY = computed(() => bottom.value - 10 - liquidHeight.value)

const bodyPath = computed(
  () =>
    `M ${x0.value} ${props.top} V ${bottom.value - 18} Q ${x0.value} ${bottom.value} ${x0.value + 18} ${bottom.value} H ${x1.value - 18} Q ${x1.value} ${bottom.value} ${x1.value} ${bottom.value - 18} V ${props.top}`,
)

const liquidPath = computed(() => {
  const x = x0.value + 9
  const w = props.width - 18
  const y = liquidY.value
  const h = liquidHeight.value
  return `M ${x} ${y} H ${x + w} V ${y + h - 14} Q ${x + w} ${y + h} ${x + w - 14} ${y + h} H ${x + 14} Q ${x} ${y + h} ${x} ${y + h - 14} Z`
})

const dots = computed(() => {
  const count = Math.max(0, Math.round(props.dotCount))
  if (!count) return []
  const accents = props.accentCount < 0 ? count : clamp(Math.round(props.accentCount), 0, count)
  const left = x0.value + 22
  const right = x1.value - 22
  const top = liquidY.value + 13
  const bottomY = bottom.value - 21
  return Array.from({ length: count }, (_, i) => ({
    x: left + (((i * 37 + 11) % 97) / 97) * (right - left),
    y: top + (((i * 53 + 7) % 89) / 89) * Math.max(0, bottomY - top),
    r: 4.1 + ((i * 17) % 5) * 0.28,
    color: i < accents ? props.dotColor : props.baseDotColor,
  }))
})
</script>

<template>
  <g>
    <ellipse :cx="cx" :cy="bottom + 5" :rx="width * 0.56" ry="8" fill="#0f172a" opacity="0.13" />
    <text v-if="title" :x="cx" :y="top - 22" text-anchor="middle" class="beaker-title">{{ title }}</text>

    <!-- vidrio -->
    <path :d="bodyPath" fill="#ffffff" fill-opacity="0.4" stroke="#8aa6b5" stroke-width="5" stroke-linejoin="round" />
    <line :x1="x0 - 10" :y1="top" :x2="x1 + 10" :y2="top" stroke="#7d9aaa" stroke-width="8" stroke-linecap="round" />
    <!-- líquido -->
    <path :d="liquidPath" :fill="liquidColor" opacity="0.88" />
    <ellipse :cx="cx" :cy="liquidY + 1" :rx="width / 2 - 10" ry="7" :fill="liquidColor" />
    <!-- brillo -->
    <line :x1="x0 + 16" :y1="top + 22" :x2="x0 + 16" :y2="bottom - 52" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.5" />

    <!-- partículas -->
    <circle v-for="(dot, index) in dots" :key="index" :cx="dot.x" :cy="dot.y" :r="dot.r" :fill="dot.color" />

    <!-- marcas -->
    <g stroke="#5f7d8d" stroke-width="3" stroke-linecap="round" opacity="0.55">
      <line :x1="x1 - 26" :y1="top + 42" :x2="x1" :y2="top + 42" />
      <line :x1="x1 - 18" :y1="top + 84" :x2="x1" :y2="top + 84" />
      <line :x1="x1 - 26" :y1="top + 126" :x2="x1" :y2="top + 126" />
      <line :x1="x1 - 18" :y1="top + 168" :x2="x1" :y2="top + 168" />
    </g>

    <!-- etiquetas -->
    <g v-if="value" :transform="`translate(${cx - 88} ${bottom + 12})`">
      <rect width="176" height="34" rx="13" fill="#ffffff" fill-opacity="0.94" />
      <text x="88" y="24" text-anchor="middle" class="beaker-value">{{ value }}</text>
    </g>
    <text v-if="caption" :x="cx" :y="bottom + 68" text-anchor="middle" class="beaker-caption">{{ caption }}</text>
  </g>
</template>

<style scoped>
.beaker-title {
  fill: #14313f;
  font-size: 21px;
  font-weight: 800;
}

.beaker-value {
  fill: #0b5f56;
  font-size: 22px;
  font-weight: 800;
}

.beaker-caption {
  fill: #45616f;
  font-size: 18px;
  font-weight: 600;
}
</style>
