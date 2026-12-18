<script setup>
import { computed } from 'vue'
import { formatDecimal as f } from '../../lib/format.js'

const props = defineProps({
  mode: { type: String, required: true },
  values: { type: Object, required: true },
  result: { type: Object, required: true },
  config: { type: Object, default: () => ({}) },
})

const hudLines = computed(() => {
  if (props.mode === 'moles') {
    return [`M(${props.config.formula}) = 18 g/mol`, `masa = ${f(props.values.masa)} g de ${props.config.formulaName}`]
  }
  return [props.config.equation, `${props.config.reactantName} → ${props.config.productName}`]
})

const bubbleText = computed(() => {
  if (props.mode === 'moles') return `n = ${f(props.result.n, 2)} mol`
  return `m = ${f(props.result.masaProd, 2)} g`
})

const ariaLabel = computed(() => {
  const v = props.values
  const r = props.result
  if (props.mode === 'moles') {
    return `${f(v.masa)} gramos de ${props.config.formulaName} son ${f(r.n, 2)} moles, es decir, ${f(r.moleculas, 2)} por diez a la veintitrés moléculas.`
  }
  return `Reacción ${props.config.equation}. A partir de ${f(v.masa)} gramos de ${props.config.reactantName} se obtienen ${f(r.masaProd, 2)} gramos de ${props.config.productName}.`
})

const extraValue = computed(() => props.result.mO2 ?? props.result.mCO2 ?? null)

// Nube de partículas para la escena de moles (posiciones fijas y limpias)
const cloudDots = [
  { x: 628, y: 236, r: 9, c: '#ff8a54' },
  { x: 652, y: 224, r: 6, c: '#2f9fd6' },
  { x: 676, y: 238, r: 6, c: '#2f9fd6' },
  { x: 705, y: 218, r: 9, c: '#ff8a54' },
  { x: 730, y: 232, r: 6, c: '#2f9fd6' },
  { x: 754, y: 246, r: 8, c: '#ff8a54' },
  { x: 640, y: 272, r: 8, c: '#ff8a54' },
  { x: 666, y: 260, r: 5, c: '#2f9fd6' },
  { x: 690, y: 276, r: 5, c: '#2f9fd6' },
  { x: 716, y: 262, r: 8, c: '#ff8a54' },
  { x: 742, y: 278, r: 5, c: '#2f9fd6' },
  { x: 762, y: 294, r: 8, c: '#ff8a54' },
  { x: 630, y: 316, r: 8, c: '#ff8a54' },
  { x: 656, y: 304, r: 5, c: '#2f9fd6' },
  { x: 678, y: 320, r: 9, c: '#ff8a54' },
  { x: 706, y: 306, r: 5, c: '#2f9fd6' },
  { x: 732, y: 320, r: 8, c: '#ff8a54' },
  { x: 754, y: 332, r: 5, c: '#2f9fd6' },
]
</script>

<template>
  <div class="particles-visual" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="particles-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f2fafc" />
          <stop offset="1" stop-color="#d9ecf3" />
        </linearGradient>
        <marker id="particles-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="24" markerHeight="24" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#0f6b64" />
        </marker>
      </defs>

      <rect width="800" height="500" fill="url(#particles-bg)" />

      <!-- Panel de datos -->
      <g transform="translate(26 22)">
        <rect :width="mode === 'stoich' ? 470 : 392" height="78" rx="18" fill="#ffffff" fill-opacity="0.93" />
        <text x="22" y="33" class="hud-line1" :class="{ 'hud-line1--eq': mode === 'stoich' }">{{ hudLines[0] }}</text>
        <text x="22" y="61" class="hud-line2">{{ hudLines[1] }}</text>
      </g>
      <g transform="translate(552 22)">
        <rect width="222" height="78" rx="20" fill="#ff6b2c" />
        <text x="111" y="49" text-anchor="middle" class="hud-bubble">{{ bubbleText }}</text>
      </g>

      <!-- ───────── Moles: de gramos a mol ───────── -->
      <template v-if="mode === 'moles'">
        <!-- tarjeta muestra -->
        <rect x="64" y="204" width="190" height="148" rx="22" fill="#ffffff" fill-opacity="0.94" />
        <text x="159" y="238" text-anchor="middle" class="card-kicker">MUESTRA</text>
        <text x="159" y="292" text-anchor="middle" class="card-formula">{{ config.formula }}</text>
        <text x="159" y="330" text-anchor="middle" class="card-detail">m = {{ f(values.masa) }} g</text>

        <!-- flecha con masa molar -->
        <line x1="270" y1="278" x2="380" y2="278" stroke="#0f6b64" stroke-width="7" stroke-linecap="round" marker-end="url(#particles-arrow)" />
        <text x="325" y="252" text-anchor="middle" class="step-pill">÷ 18 g/mol</text>
        <text x="325" y="314" text-anchor="middle" class="step-sub">n = m ÷ M</text>

        <!-- tarjeta cantidad -->
        <rect x="398" y="204" width="184" height="148" rx="22" fill="#14313f" />
        <text x="490" y="238" text-anchor="middle" class="card-kicker card-kicker--light">CANTIDAD</text>
        <text x="490" y="292" text-anchor="middle" class="card-value">{{ f(result.n, 2) }} mol</text>
        <text x="490" y="330" text-anchor="middle" class="card-detail card-detail--light">n = m ÷ M</text>

        <!-- nube de moléculas -->
        <g>
          <circle
            v-for="(dot, index) in cloudDots"
            :key="index"
            :cx="dot.x"
            :cy="dot.y"
            :r="dot.r"
            :fill="dot.c"
            opacity="0.9"
          />
          <text x="698" y="374" text-anchor="middle" class="scene-label">moléculas</text>
        </g>

        <!-- pie -->
        <g transform="translate(170 424)">
          <rect width="460" height="46" rx="16" fill="#ffffff" fill-opacity="0.9" />
          <text x="230" y="30" text-anchor="middle" class="footer-text">1 mol = 6,022·10²³ partículas (número de Avogadro)</text>
        </g>
      </template>

      <!-- ───────── Estequiometría: reactivo → producto ───────── -->
      <template v-else>
        <!-- reactivo -->
        <rect x="46" y="200" width="216" height="158" rx="22" fill="#ffffff" fill-opacity="0.94" />
        <rect x="46" y="200" width="216" height="10" rx="5" fill="#1ab394" />
        <text x="154" y="242" text-anchor="middle" class="card-kicker">REACTIVO</text>
        <text x="154" y="294" text-anchor="middle" class="card-formula">{{ config.reactant }}</text>
        <text x="154" y="330" text-anchor="middle" class="card-detail">{{ f(values.masa) }} g → {{ f(result.nreact, 3) }} mol</text>

        <!-- flecha de proporción -->
        <line x1="278" y1="280" x2="386" y2="280" stroke="#0f6b64" stroke-width="7" stroke-linecap="round" marker-end="url(#particles-arrow)" />
        <text x="332" y="254" text-anchor="middle" class="step-pill">{{ config.ratioLabel }}</text>
        <text x="332" y="316" text-anchor="middle" class="step-sub">proporción</text>

        <!-- producto -->
        <rect x="404" y="200" width="224" height="158" rx="22" fill="#ffffff" fill-opacity="0.94" />
        <rect x="404" y="200" width="224" height="10" rx="5" :fill="config.productColor || '#ff7a3d'" />
        <text x="516" y="242" text-anchor="middle" class="card-kicker card-kicker--orange">PRODUCTO</text>
        <text x="516" y="294" text-anchor="middle" class="card-formula">{{ config.product }}</text>
        <text x="516" y="330" text-anchor="middle" class="card-detail">{{ f(result.nprod, 3) }} mol → {{ f(result.masaProd, 2) }} g</text>

        <!-- producto extra -->
        <g v-if="extraValue !== null" transform="translate(404 372)">
          <rect width="224" height="42" rx="15" fill="#ffffff" fill-opacity="0.9" />
          <text x="112" y="28" text-anchor="middle" class="extra-text">{{ config.extraLabel }}: {{ f(extraValue, 2) }} g</text>
        </g>

        <text x="338" y="462" text-anchor="middle" class="footer-text footer-text--plain">
          Los coeficientes de la ecuación indican la proporción en moles
        </text>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.particles-visual {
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
  font-size: 24px;
  font-weight: 800;
}

.hud-line1--eq {
  font-size: 22px;
}

.hud-line2 {
  fill: #526275;
  font-size: 20px;
  font-weight: 600;
}

.hud-bubble {
  fill: #ffffff;
  font-size: 28px;
  font-weight: 800;
}

.card-kicker {
  fill: #0b6f5f;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 0.09em;
}

.card-kicker--light {
  fill: #99f6e4;
}

.card-kicker--orange {
  fill: #b5410d;
}

.card-formula {
  fill: #14313f;
  font-size: 40px;
  font-weight: 800;
}

.card-value {
  fill: #ffffff;
  font-size: 34px;
  font-weight: 800;
}

.card-detail {
  fill: #334155;
  font-size: 20px;
  font-weight: 700;
}

.card-detail--light {
  fill: #b7e6df;
}

.step-pill {
  fill: #0b5f56;
  font-size: 23px;
  font-weight: 800;
}

.step-sub {
  fill: #526275;
  font-size: 18px;
  font-weight: 600;
}

.scene-label {
  fill: #526275;
  font-size: 18px;
  font-weight: 700;
}

.footer-text {
  fill: #14313f;
  font-size: 19px;
  font-weight: 700;
}

.footer-text--plain {
  fill: #45616f;
  font-weight: 600;
}

.extra-text {
  fill: #0b5f56;
  font-size: 20px;
  font-weight: 800;
}
</style>
