<script setup>
import { computed } from 'vue'
import { formatDecimal as f } from '../../lib/format.js'
import LabBeaker from './LabBeaker.vue'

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
  switch (props.mode) {
    case 'percent':
      return [`${c.soluteLabel}: ${f(v.soluto)} ${c.soluteUnit}`, `${c.solventLabel}: ${f(v.disolvente)} ${c.solventUnit}`]
    case 'concentration':
      return [`${c.soluteLabel}: ${f(v.soluto)} ${c.soluteUnit}`, `V disolución = ${f(v.volumen)} ${c.volumeUnit}`]
    case 'soluteMass':
      return [`c = ${f(v.concentracion)} ${c.concentrationUnit}`, `V = ${f(v.volumen)} ${c.volumeUnit}`]
    case 'dilution':
      return [`c₁ = ${f(v.c1)} g/L · V₁ = ${f(v.v1)} mL`, `V₂ = ${f(v.v2)} mL · soluto = ${f(props.result.m, 2)} g`]
    case 'molarity':
      return [`${c.soluteName}: ${f(v.masa, 1)} g`, `V = ${f(v.volumen, 1)} ${c.volumeUnit}`]
    case 'densityConcentration':
      return [`Soluto: ${f(v.soluto)} g · Agua: ${f(v.disolvente)} g`, `d = ${f(v.densidad, 2)} ${c.densityUnit}`]
    default:
      return []
  }
})

const bubbleText = computed(() => {
  const r = props.result
  switch (props.mode) {
    case 'percent':
      return `${f(r.pct, 2)} %`
    case 'concentration':
      return `${f(r.c, 2)} g/L`
    case 'soluteMass':
      return `${f(r.m, 2)} g`
    case 'dilution':
      return `${f(r.c2, 2)} g/L`
    case 'molarity':
      return `${f(r.c, 2)} mol/L`
    case 'densityConcentration':
      return `${f(r.c, 2)} g/L`
    default:
      return ''
  }
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  const c = props.config
  switch (props.mode) {
    case 'percent':
      return `Un recipiente con ${f(v.soluto)} gramos de ${c.soluteLabel} y ${f(v.disolvente)} gramos de ${c.solventLabel}. El porcentaje en masa de ${c.soluteLabel} es ${f(r.pct, 2)} por ciento.`
    case 'concentration':
      return `Una disolución con ${f(v.soluto)} gramos de ${c.soluteLabel} en ${f(v.volumen)} mililitros tiene una concentración de ${f(r.c, 2)} gramos por litro.`
    case 'soluteMass':
      return `Una disolución de ${f(v.concentracion)} gramos por litro en ${f(v.volumen)} mililitros contiene ${f(r.m, 2)} gramos de soluto.`
    case 'dilution':
      return `Una disolución de ${f(v.c1)} gramos por litro y ${f(v.v1)} mililitros se diluye hasta ${f(v.v2)} mililitros; su nueva concentración es ${f(r.c2, 2)} gramos por litro.`
    case 'molarity':
      return `Una disolución de ${f(v.masa, 1)} gramos de ${c.soluteName} en ${f(v.volumen, 1)} ${c.volumeUnit === 'L' ? 'litros' : 'mililitros'} tiene una molaridad de ${f(r.c, 2)} moles por litro.`
    case 'densityConcentration':
      return `Una disolución de ${f(v.soluto)} gramos de soluto y ${f(v.disolvente)} gramos de agua con densidad ${f(v.densidad, 2)} gramos por centímetro cúbico tiene una concentración de ${f(r.c, 2)} gramos por litro.`
    default:
      return 'Escena de disoluciones'
  }
})

// Parámetros de cada montaje
const percentDots = computed(() => ({
  count: 34,
  accents: Math.round(clamp(props.result.pct / 100, 0, 1) * 34),
}))

const volumeLiters = computed(() => {
  if (props.mode === 'molarity' && props.config.volumeUnit === 'L') return props.values.volumen
  return props.values.volumen / 1000
})

const fillFromVolume = computed(() => {
  if (props.mode === 'densityConcentration') {
    return clamp(props.result.vL / 2, 0.08, 0.95)
  }
  if (props.mode === 'molarity' && props.config.volumeUnit === 'L') {
    return clamp(props.values.volumen / 10, 0.08, 0.95)
  }
  return clamp(volumeLiters.value / 2, 0.08, 0.95)
})

const concentrationDots = computed(() => 4 + Math.round(clamp(props.values.soluto / 150, 0, 1) * 28))
const soluteMassDots = computed(() => 4 + Math.round(clamp(props.values.concentracion / 200, 0, 1) * 28))
const molarityDots = computed(() => 4 + Math.round(clamp(props.result.n / 3, 0, 1) * 28))
const densityDots = computed(() => 4 + Math.round(clamp(props.values.soluto / 80, 0, 1) * 28))

const dilutionFill1 = computed(() => clamp(props.values.v1 / 1000, 0.1, 0.95))
const dilutionFill2 = computed(() => clamp(props.values.v2 / 2000, 0.1, 0.95))

const liquidFor = computed(() => {
  if (props.mode === 'percent') return '#eaf2f5'
  if (props.mode === 'molarity') return '#d6eff9'
  if (props.mode === 'dilution') return '#d6eff9'
  return '#bfe6f8'
})
</script>

<template>
  <div class="solution-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="solution-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f1f9fc" />
          <stop offset="0.775" stop-color="#dff0f5" />
          <stop offset="1" stop-color="#cfe4ec" />
        </linearGradient>
      </defs>

      <rect width="800" height="500" fill="url(#solution-bg)" />
      <rect y="392" width="800" height="108" fill="#c9dfe8" opacity="0.85" />
      <line x1="0" y1="392" x2="800" y2="392" stroke="#aac8d4" stroke-width="3" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect width="372" height="74" rx="18" fill="#ffffff" fill-opacity="0.93" />
        <text x="22" y="32" class="hud-line1">{{ hudLines[0] }}</text>
        <text x="22" y="59" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="74" rx="20" fill="#ff6b2c" />
        <text x="111" y="46" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Porcentaje en masa (mezcla) ───────── -->
      <template v-if="mode === 'percent'">
        <LabBeaker
          :cx="400"
          :top="176"
          :width="220"
          :height="212"
          :fill="0.58"
          liquid-color="#eef4f6"
          :dot-count="percentDots.count"
          :accent-count="percentDots.accents"
          :dot-color="config.soluteColor"
          :base-dot-color="config.solventColor"
          title="Mezcla"
          :value="`${f(result.total, 0)} g en total`"
          :caption="`${f(result.pct, 2)} % de ${config.soluteLabel.toLowerCase()}`"
        />
      </template>

      <!-- ───────── Concentración g/L ───────── -->
      <template v-else-if="mode === 'concentration'">
        <LabBeaker
          :cx="400"
          :top="176"
          :width="220"
          :height="212"
          :fill="fillFromVolume"
          :liquid-color="liquidFor"
          :dot-count="concentrationDots"
          :dot-color="config.soluteColor"
          title="Disolución"
          :value="`${f(result.c, 2)} g/L`"
          :caption="`${f(values.soluto)} g de ${config.soluteLabel.toLowerCase()} en ${f(values.volumen)} mL`"
        />
      </template>

      <!-- ───────── Masa de soluto ───────── -->
      <template v-else-if="mode === 'soluteMass'">
        <LabBeaker
          :cx="400"
          :top="176"
          :width="220"
          :height="212"
          :fill="fillFromVolume"
          liquid-color="#bfe6f8"
          :dot-count="soluteMassDots"
          :dot-color="config.soluteColor"
          title="Disolución"
          :value="`${f(result.m, 2)} g de soluto`"
          :caption="`${f(values.volumen)} mL de una disolución de ${f(values.concentracion)} g/L`"
        />
      </template>

      <!-- ───────── Dilución: dos vasos ───────── -->
      <template v-else-if="mode === 'dilution'">
        <LabBeaker
          :cx="232"
          :top="176"
          :width="188"
          :height="212"
          :fill="dilutionFill1"
          liquid-color="#bfe6f8"
          :dot-count="18"
          :dot-color="config.soluteColor"
          title="Antes de diluir"
          :value="`c₁ = ${f(values.c1)} g/L`"
          :caption="`V₁ = ${f(values.v1)} mL`"
        />
        <LabBeaker
          :cx="568"
          :top="176"
          :width="188"
          :height="212"
          :fill="dilutionFill2"
          liquid-color="#bfe6f8"
          :dot-count="18"
          :dot-color="config.soluteColor"
          title="Después de añadir agua"
          :value="`c₂ = ${f(result.c2, 2)} g/L`"
          :caption="`V₂ = ${f(values.v2)} mL`"
        />
        <g transform="translate(372 270)">
          <path d="M0 14 H52" stroke="#0f6b64" stroke-width="6" stroke-linecap="round" />
          <path d="M42 2 L56 14 L42 26" fill="none" stroke="#0f6b64" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      </template>

      <!-- ───────── Molaridad ───────── -->
      <template v-else-if="mode === 'molarity'">
        <LabBeaker
          :cx="400"
          :top="176"
          :width="220"
          :height="212"
          :fill="fillFromVolume"
          :liquid-color="liquidFor"
          :dot-count="molarityDots"
          :dot-color="config.soluteColor"
          :title="`Disolución de ${config.soluteName}`"
          :value="`${f(result.c, 2)} mol/L`"
          :caption="`M(${config.soluteName}) = ${f(config.molarMass, 1)} g/mol · n = ${f(result.n, 2)} mol`"
        />
      </template>

      <!-- ───────── Concentración con densidad ───────── -->
      <template v-else-if="mode === 'densityConcentration'">
        <LabBeaker
          :cx="400"
          :top="176"
          :width="220"
          :height="212"
          :fill="fillFromVolume"
          liquid-color="#bfe6f8"
          :dot-count="densityDots"
          :dot-color="config.soluteColor"
          title="Disolución"
          :value="`${f(result.c, 2)} g/L`"
          :caption="`${f(result.total, 0)} g de disolución → ${f(result.vL, 4)} L`"
        />
      </template>
    </svg>
  </div>
</template>

<style scoped>
.solution-visual {
  width: 100%;
  height: 100%;
  background: #e9f4f8;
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
</style>
