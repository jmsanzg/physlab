<script setup>
import { computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { COURSE_LABELS, SUBJECT_INFO, findLab } from '../data/labs.js'
import { subjects } from '../data/courses.js'
import { formatDecimal as f } from '../lib/format.js'
import RoadVisual from '../components/labs/RoadVisual.vue'
import ForcesVisual from '../components/labs/ForcesVisual.vue'
import EnergyVisual from '../components/labs/EnergyVisual.vue'
import ThermalVisual from '../components/labs/ThermalVisual.vue'
import DensityVisual from '../components/labs/DensityVisual.vue'
import SolutionVisual from '../components/labs/SolutionVisual.vue'
import AtomVisual from '../components/labs/AtomVisual.vue'
import ParticlesVisual from '../components/labs/ParticlesVisual.vue'
import CircuitVisual from '../components/labs/CircuitVisual.vue'

const route = useRoute()

const visuals = {
  road: RoadVisual,
  forces: ForcesVisual,
  energy: EnergyVisual,
  thermal: ThermalVisual,
  density: DensityVisual,
  solution: SolutionVisual,
  atom: AtomVisual,
  particles: ParticlesVisual,
  circuit: CircuitVisual,
}

const values = reactive({})

const lab = computed(() =>
  findLab(route.params.subject, route.params.course, route.params.exercise),
)
const subjectInfo = computed(() => SUBJECT_INFO[lab.value?.subject] || null)
const courseLabel = computed(() => COURSE_LABELS[lab.value?.course] || '')

const course = computed(
  () =>
    subjects
      .find((subject) => subject.id === lab.value?.subject)
      ?.courses.find((item) => item.id === lab.value?.course) || null,
)
const courseActivities = computed(() => course.value?.activities || [])
const activityNumber = computed(
  () =>
    courseActivities.value.findIndex(
      (activity) => activity.kind === 'lab' && activity.id === lab.value?.id,
    ) + 1,
)

const subjectLabs = computed(() => {
  const subject = subjects.find((item) => item.id === lab.value?.subject)
  if (!subject) return []
  return subject.courses.flatMap((item) =>
    item.activities
      .filter((activity) => activity.kind === 'lab')
      .map((activity) => ({ ...activity, courseLabel: item.label })),
  )
})

const nextActivity = computed(() => {
  if (!lab.value) return null
  const index = subjectLabs.value.findIndex((activity) => activity.id === lab.value.id)
  return index >= 0 ? subjectLabs.value[index + 1] || null : null
})
const nextIsOtherCourse = computed(
  () => !!nextActivity.value && nextActivity.value.courseLabel !== courseLabel.value,
)

const result = computed(() => (lab.value ? lab.value.compute(values) : {}))
const visualComponent = computed(() =>
  lab.value ? visuals[lab.value.visual?.type] || null : null,
)
const mainOutput = computed(
  () => lab.value?.outputs.find((output) => output.main) || lab.value?.outputs[0] || null,
)
const secondaryOutputs = computed(() =>
  lab.value ? lab.value.outputs.filter((output) => output !== mainOutput.value) : [],
)
const mainNumber = computed(() =>
  mainOutput.value ? f(result.value[mainOutput.value.key], mainOutput.value.decimals ?? 2) : '',
)
const insightText = computed(() => {
  if (!lab.value) return ''
  return typeof lab.value.insight === 'function'
    ? lab.value.insight(values, result.value)
    : lab.value.insight
})

const decimalsForStep = (step) => {
  const text = String(step)
  return text.includes('.') ? text.split('.')[1].length : 0
}
const inputDecimals = (input) => input.decimals ?? decimalsForStep(input.step)
const formatInputValue = (input) => f(values[input.key], inputDecimals(input))
const inputValueText = (input) =>
  `${formatInputValue(input)}${input.unit ? ` ${input.unit}` : ''}`

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function minOf(input) {
  let min = input.min ?? 0
  if (input.minFrom) {
    min = Math.max(min, values[input.minFrom] + (input.minOffset ?? 0))
  }
  return min
}

function maxOf(input) {
  return input.max ?? 100
}

function fillPercent(input) {
  const min = minOf(input)
  const max = maxOf(input)
  return max > min ? clamp(((values[input.key] - min) / (max - min)) * 100, 0, 100) : 0
}

function edgeText(input, value) {
  const number = f(value, decimalsForStep(input.step))
  return input.unit ? `${number} ${input.unit}` : number
}

function onInputChange() {
  if (!lab.value) return
  // Al mover un control, los controles dependientes (p. ej. V₂ ≥ V₁ o A ≥ Z) se ajustan solos.
  for (const input of lab.value.inputs) {
    if (input.minFrom) {
      const min = minOf(input)
      if (values[input.key] < min) values[input.key] = min
    }
  }
}

function initValues() {
  for (const key of Object.keys(values)) delete values[key]
  if (!lab.value) return
  for (const input of lab.value.inputs) values[input.key] = input.value
}

watch(() => lab.value?.id, initValues, { immediate: true })

function formatOutput(output) {
  if (!output) return ''
  return f(result.value[output.key], output.decimals ?? 2)
}

function stepBody(step) {
  return typeof step.body === 'function' ? step.body(values, result.value) : step.body
}

function activityKindLabel(activity) {
  return activity.kind === 'simulator' ? 'Simulación 3D' : 'Laboratorio'
}
</script>

<template>
  <div v-if="lab" class="lab-view">
    <header class="lab-heading">
      <div class="heading-copy">
        <div class="heading-tags">
          <span class="tag tag-subject">
            <i class="bi bi-mortarboard-fill" aria-hidden="true"></i>
            {{ subjectInfo.name }} · {{ courseLabel }}
          </span>
          <span class="tag">{{ lab.topic }}</span>
          <span class="tag tag-number">Actividad {{ activityNumber }} de {{ courseActivities.length }}</span>
        </div>
        <h1>{{ lab.title }}</h1>
        <p>{{ lab.prompt }}</p>
      </div>
      <RouterLink to="/" class="back-link">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
        Volver al inicio
      </RouterLink>
    </header>

    <div class="lab-layout">
      <!-- Escena interactiva -->
      <div class="area-stage">
        <section class="stage-card" aria-label="Escena interactiva del laboratorio">
          <div class="lab-stage">
            <component
              :is="visualComponent"
              v-if="visualComponent"
              :mode="lab.visual.mode"
              :values="values"
              :result="result"
              :config="lab.visual"
            />
          </div>
        </section>
      </div>

      <!-- Resultado, controles y navegación -->
      <div class="area-side">
        <div class="side-stack">
          <section class="result-card" aria-labelledby="result-kicker">
            <div class="result-head">
              <span id="result-kicker" class="result-kicker">{{ mainOutput.label }}</span>
              <span class="result-live"><span class="live-dot"></span> En directo</span>
            </div>

            <div class="result-value">
              {{ mainNumber }}<span class="result-unit">{{ mainOutput.unit }}</span>
            </div>

            <ul class="result-inputs" aria-label="Valores actuales">
              <li v-for="input in lab.inputs" :key="input.key">
                <span class="input-symbol">{{ input.symbol }}</span> = {{ inputValueText(input) }}
              </li>
            </ul>

            <dl
              v-if="secondaryOutputs.length"
              class="result-stats"
              :style="{ gridTemplateColumns: `repeat(${secondaryOutputs.length}, minmax(0, 1fr))` }"
            >
              <div v-for="output in secondaryOutputs" :key="output.key">
                <dt>{{ output.label }}</dt>
                <dd>{{ formatOutput(output) }} <small>{{ output.unit }}</small></dd>
              </div>
            </dl>

            <p class="result-note">
              <i class="bi bi-lightbulb" aria-hidden="true"></i>
              <span>{{ insightText }}</span>
            </p>
          </section>

          <section class="controls-card" aria-labelledby="controls-title">
            <div class="card-heading">
              <span class="heading-icon" aria-hidden="true"><i class="bi bi-sliders2"></i></span>
              <div>
                <h2 id="controls-title">Juega con los datos</h2>
                <p>Mueve los controles y mira cómo cambian el resultado y la fórmula.</p>
              </div>
            </div>

            <div v-for="input in lab.inputs" :key="input.key" class="control-group">
              <div class="control-head">
                <label :for="`field-${lab.id}-${input.key}`">
                  {{ input.label }} <span class="var">{{ input.symbol }}</span>
                </label>
                <output :for="`field-${lab.id}-${input.key}`" class="control-value">
                  {{ inputValueText(input) }}
                </output>
              </div>
              <input
                :id="`field-${lab.id}-${input.key}`"
                v-model.number="values[input.key]"
                type="range"
                class="range"
                :min="minOf(input)"
                :max="maxOf(input)"
                :step="input.step"
                :style="{ '--fill': `${fillPercent(input)}%` }"
                :aria-valuetext="inputValueText(input)"
                @input="onInputChange"
              />
              <div class="range-ends" aria-hidden="true">
                <span>{{ edgeText(input, minOf(input)) }}</span>
                <span>{{ edgeText(input, maxOf(input)) }}</span>
              </div>
            </div>
          </section>

          <section class="side-card" aria-labelledby="course-activities-title">
            <span class="side-kicker">{{ subjectInfo.name }} · {{ courseLabel }}</span>
            <h2 id="course-activities-title">Actividades del curso</h2>
            <ol class="course-activity-list">
              <li v-for="(activity, index) in courseActivities" :key="activity.id">
                <RouterLink
                  :to="activity.route"
                  class="course-activity-link"
                  :class="{ 'is-current': activity.kind === 'lab' && activity.id === lab.id }"
                  :aria-current="activity.kind === 'lab' && activity.id === lab.id ? 'page' : undefined"
                >
                  <span class="activity-num" aria-hidden="true">{{ index + 1 }}</span>
                  <span class="activity-copy">
                    <strong>{{ activity.menuTitle || activity.title }}</strong>
                    <small>{{ activityKindLabel(activity) }}</small>
                  </span>
                  <i
                    :class="activity.kind === 'simulator' ? 'bi-box-arrow-up-right' : 'bi-chevron-right'"
                    aria-hidden="true"
                  ></i>
                </RouterLink>
              </li>
            </ol>
          </section>

          <RouterLink v-if="nextActivity" :to="nextActivity.route" class="next-card">
            <span class="side-kicker">{{ nextIsOtherCourse ? 'Siguiente curso' : 'Siguiente laboratorio' }}</span>
            <strong>{{ nextActivity.menuTitle || nextActivity.title }}</strong>
            <span class="next-meta">
              <template v-if="nextIsOtherCourse">{{ nextActivity.courseLabel }} · </template>
              {{ subjectInfo.name }}
              <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </span>
          </RouterLink>
        </div>
      </div>

      <!-- Fórmula y explicación -->
      <div class="area-formula">
        <section class="formula-card" aria-labelledby="formula-title">
          <div class="card-heading">
            <span class="heading-icon heading-icon--orange" aria-hidden="true"><i class="bi bi-calculator"></i></span>
            <div>
              <h2 id="formula-title">La fórmula, paso a paso</h2>
              <p>Cambia los datos y mira cómo se actualiza el cálculo.</p>
            </div>
          </div>

          <div class="formula-hero">
            <div class="formula-ribbon">{{ lab.formula.title }}</div>
            <div class="formula-main">{{ lab.formula.expr }}</div>
            <p class="formula-note">{{ lab.formula.note }}</p>
          </div>

          <div class="origin-box">
            <span class="origin-icon" aria-hidden="true"><i class="bi bi-lightbulb"></i></span>
            <div>
              <strong>¿De dónde viene esta fórmula?</strong>
              <p>{{ lab.origin }}</p>
            </div>
          </div>

          <ol class="formula-steps">
            <li
              v-for="(step, index) in lab.steps"
              :key="index"
              :class="{ 'is-result': index === lab.steps.length - 1 }"
            >
              <span class="step-index" aria-hidden="true">{{ index + 1 }}</span>
              <div>
                <span class="step-label">{{ step.title }}</span>
                <span class="math-line">{{ stepBody(step) }}</span>
              </div>
            </li>
          </ol>

          <p class="source-row">
            <i class="bi bi-link-45deg" aria-hidden="true"></i>
            Tipo de problema original:
            <a :href="lab.source.url" target="_blank" rel="noopener noreferrer">
              {{ lab.source.label }}
              <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
            </a>
          </p>
        </section>
      </div>
    </div>
  </div>

  <section v-else class="not-found-card">
    <span class="not-found-icon" aria-hidden="true"><i class="bi bi-search"></i></span>
    <h1>No encontramos ese laboratorio</h1>
    <p>Puede que el enlace esté mal escrito o que la actividad ya no exista.</p>
    <RouterLink to="/" class="btn-home">
      <i class="bi bi-arrow-left" aria-hidden="true"></i>
      Volver al inicio
    </RouterLink>
  </section>
</template>

<style scoped>
.lab-view {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ---------- Cabecera ---------- */
.lab-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem 2rem;
}

.heading-copy {
  min-width: 0;
}

.heading-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.65rem;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.27rem 0.62rem;
  border: 1px solid #dce5ee;
  border-radius: 999px;
  background: #fff;
  color: #5b6b7c;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.tag-subject {
  border-color: #bfe6de;
  background: #e9f8f5;
  color: #0c7a68;
}

.tag-number {
  border-color: #ffe0cf;
  background: #fff5ef;
  color: #a64a1f;
}

.lab-heading h1 {
  margin: 0 0 0.4rem;
  color: var(--ink);
  font-size: clamp(1.65rem, 2.5vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.heading-copy p {
  max-width: 48rem;
  margin: 0;
  color: #5b6b7c;
  font-size: 0.92rem;
  line-height: 1.65;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid #dce5ee;
  border-radius: 9px;
  background: #fff;
  color: #526275;
  font-size: 0.77rem;
  font-weight: 700;
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.back-link:hover {
  border-color: #9ad9cd;
  background: #f4fbf9;
  color: #0c7a68;
}

.back-link:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.35);
  outline-offset: 2px;
}

/* ---------- Rejilla ---------- */
.lab-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.82fr) minmax(330px, 1fr);
  grid-template-areas:
    'stage side'
    'formula side';
  gap: 1.25rem;
  align-items: start;
}

.area-stage {
  grid-area: stage;
  min-width: 0;
}

.area-side {
  grid-area: side;
  min-width: 0;
}

.area-formula {
  grid-area: formula;
  min-width: 0;
}

.side-stack {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

/* ---------- Escena ---------- */
.stage-card {
  padding: 0.65rem;
  border: 1px solid #e3eaf1;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 32px -26px rgba(15, 23, 42, 0.4);
}

.lab-stage {
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 13px;
  background: #e8f4f8;
}

/* ---------- Resultado ---------- */
.result-card {
  position: relative;
  overflow: hidden;
  padding: 1.3rem 1.35rem 1.2rem;
  border-radius: 18px;
  color: #fff;
  background:
    radial-gradient(circle at 92% 0%, rgba(94, 234, 212, 0.22), transparent 36%),
    linear-gradient(145deg, #123542 0%, #0d343d 55%, #0b4a4c 100%);
  box-shadow: 0 18px 36px -26px rgba(13, 42, 54, 0.7);
}

.result-card::after {
  content: '';
  position: absolute;
  right: -42px;
  bottom: -52px;
  width: 170px;
  height: 170px;
  border: 22px solid rgba(255, 255, 255, 0.035);
  border-radius: 50%;
  pointer-events: none;
}

.result-head {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem 0.6rem;
}

.result-kicker {
  color: #99f6e4;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.result-live {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.27rem 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #e2f8f4;
  font-size: 0.69rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #5eead4;
  box-shadow: 0 0 0 3px rgba(94, 234, 212, 0.18);
}

.result-value {
  position: relative;
  z-index: 1;
  margin: 0.6rem 0 0.45rem;
  font-size: clamp(2.5rem, 3.5vw, 3.2rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.result-unit {
  margin-left: 0.16em;
  color: #99f6e4;
  font-size: 0.4em;
  font-weight: 700;
  letter-spacing: 0;
  white-space: nowrap;
}

.result-inputs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0 0 0.95rem;
  padding: 0;
  list-style: none;
}

.result-inputs li {
  padding: 0.24rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.84);
  font-size: 0.71rem;
  font-weight: 600;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
}

.input-symbol {
  color: #99f6e4;
  font-family: var(--font-math);
  font-size: 1.05em;
  font-style: italic;
  font-weight: 700;
}

.result-stats {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding-top: 0.9rem;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.result-stats dt {
  margin-bottom: 0.18rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  line-height: 1.35;
  text-transform: uppercase;
}

.result-stats dd {
  margin: 0;
  color: #fff;
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.result-stats small {
  color: rgba(255, 255, 255, 0.62);
  font-size: 0.68em;
  font-weight: 600;
}

.result-note {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0.85rem 0 0;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.76);
  font-size: 0.75rem;
  line-height: 1.5;
}

.result-note i {
  flex: 0 0 auto;
  margin-top: 0.08rem;
  color: #f8d38a;
}

/* ---------- Controles ---------- */
.controls-card,
.formula-card,
.side-card {
  border: 1px solid #e3eaf1;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 32px -26px rgba(15, 23, 42, 0.4);
}

.controls-card {
  padding: 1.3rem 1.35rem 1.25rem;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  gap: 0.72rem;
  margin-bottom: 1.05rem;
}

.heading-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: #e4f7f3;
  color: #0f8f7a;
  font-size: 1.02rem;
}

.heading-icon--orange {
  background: #fff0e7;
  color: #e5581e;
}

.card-heading h2 {
  margin: 0;
  color: var(--ink);
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.3;
}

.card-heading p {
  margin: 0.16rem 0 0;
  color: #5b6b7c;
  font-size: 0.78rem;
  line-height: 1.45;
}

.control-group + .control-group {
  margin-top: 1rem;
}

.control-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-bottom: 0.15rem;
}

.control-head label {
  margin: 0;
  color: #334155;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.35;
}

.var {
  color: #0b6f5f;
  font-family: var(--font-math);
  font-size: 1.05em;
  font-style: italic;
  font-weight: 700;
  white-space: nowrap;
}

.control-value {
  flex: 0 0 auto;
  padding: 0.18rem 0.52rem;
  border: 1px solid #d4ece7;
  border-radius: 8px;
  background: #f0f9f7;
  color: #0b6f5f;
  font-size: 0.77rem;
  font-weight: 800;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.range {
  display: block;
  width: 100%;
  height: 24px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  --fill-color: #1ab394;
  --thumb-color: #1ab394;
  --fill: 50%;
}

.range::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--fill-color) 0%,
    var(--fill-color) var(--fill),
    #e2e8f0 var(--fill),
    #e2e8f0 100%
  );
}

.range::-moz-range-track {
  height: 8px;
  border-radius: 999px;
  background: #e2e8f0;
}

.range::-moz-range-progress {
  height: 8px;
  border-radius: 999px;
  background: var(--fill-color);
}

.range::-webkit-slider-thumb {
  width: 20px;
  height: 20px;
  margin-top: -6px;
  border: 3px solid var(--thumb-color);
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  -webkit-appearance: none;
  appearance: none;
}

.range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 3px solid var(--thumb-color);
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);
}

.range:hover::-webkit-slider-thumb {
  transform: scale(1.08);
}

.range:focus-visible {
  outline: none;
}

.range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px rgba(26, 179, 148, 0.3);
}

.range:focus-visible::-moz-range-thumb {
  box-shadow: 0 0 0 4px rgba(26, 179, 148, 0.3);
}

.range-ends {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.05rem;
  color: #64748b;
  font-size: 0.67rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* ---------- Fórmula ---------- */
.formula-card {
  padding: 1.3rem 1.4rem 1.4rem;
}

.formula-hero {
  padding: 1.05rem 1.15rem 1rem;
  border: 1px solid #d6ebe7;
  border-radius: 14px;
  background:
    radial-gradient(circle at 100% 0%, rgba(26, 179, 148, 0.1), transparent 38%),
    linear-gradient(135deg, #f2fbf9 0%, #eff7fb 100%);
  text-align: center;
}

.formula-ribbon {
  margin-bottom: 0.35rem;
  color: #0b6f5f;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.formula-main {
  color: #123b44;
  font-family: var(--font-math);
  font-size: clamp(1.18rem, 2.1vw, 1.8rem);
  font-style: italic;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: break-word;
}

.formula-note {
  margin: 0.5rem 0 0;
  color: #526275;
  font-size: 0.8rem;
  line-height: 1.55;
}

.origin-box {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  margin-top: 0.9rem;
  padding: 0.85rem 0.9rem;
  border: 1px solid #f6e1bb;
  border-radius: 12px;
  background: #fffaf0;
}

.origin-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: #fdebc8;
  color: #a16812;
  font-size: 0.9rem;
}

.origin-box strong {
  display: block;
  margin-bottom: 0.15rem;
  color: #6f4a11;
  font-size: 0.83rem;
  font-weight: 800;
}

.origin-box p {
  margin: 0;
  color: #5f4d28;
  font-size: 0.82rem;
  line-height: 1.62;
}

.formula-steps {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

.formula-steps li {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  padding: 0.62rem 0.75rem;
  border: 1px solid #eef2f6;
  border-radius: 11px;
  background: #f8fafc;
}

.step-index {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e3f2f6;
  color: #0f6f7a;
  font-size: 0.7rem;
  font-weight: 800;
  line-height: 1;
}

.step-label {
  display: block;
  margin-bottom: 0.16rem;
  color: #5b6b7c;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  line-height: 1.35;
  text-transform: uppercase;
}

.math-line {
  display: block;
  color: #173f4a;
  font-family: var(--font-math);
  font-size: clamp(0.95rem, 1.3vw, 1.06rem);
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: break-word;
}

.formula-steps li.is-result {
  border-color: #ffdcc9;
  background: #fff6f0;
}

.formula-steps li.is-result .step-index {
  background: #ffe0ce;
  color: #b84a17;
}

.formula-steps li.is-result .step-label {
  color: #b8683f;
}

.formula-steps li.is-result .math-line {
  color: #b5410d;
  font-weight: 700;
}

.source-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin: 1rem 0 0;
  padding-top: 0.85rem;
  border-top: 1px solid #eef2f6;
  color: #64748b;
  font-size: 0.72rem;
  line-height: 1.5;
}

.source-row > i {
  color: #0f8f7a;
  font-size: 0.95rem;
}

.source-row a {
  color: #0b6f5f;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-color: rgba(11, 111, 95, 0.35);
  text-underline-offset: 2px;
}

.source-row a:hover {
  color: #084f44;
  text-decoration-color: currentColor;
}

.source-row a i {
  margin-left: 0.1rem;
  font-size: 0.68rem;
}

/* ---------- Lateral: actividades y siguiente ---------- */
.side-card {
  padding: 1.15rem 1.15rem 1.2rem;
}

.side-kicker {
  display: block;
  margin-bottom: 0.28rem;
  color: #0b6f5f;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.side-card h2 {
  margin: 0 0 0.8rem;
  color: var(--ink);
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.35;
}

.course-activity-list {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.course-activity-link {
  display: flex;
  align-items: center;
  gap: 0.62rem;
  padding: 0.56rem 0.6rem;
  border: 1px solid transparent;
  border-radius: 10px;
  color: #45566a;
  text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.course-activity-link:hover {
  border-color: #d9ebe6;
  background: #f5fbfa;
  color: #14313f;
}

.course-activity-link.is-current {
  border-color: #a9ddd3;
  background: #eaf8f5;
  color: #0b5f56;
}

.course-activity-link:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.35);
  outline-offset: 2px;
}

.activity-num {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 25px;
  height: 25px;
  border-radius: 8px;
  background: #eef2f6;
  color: #5b6b7c;
  font-size: 0.68rem;
  font-weight: 800;
}

.course-activity-link.is-current .activity-num {
  background: #1ab394;
  color: #fff;
}

.activity-copy {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.activity-copy strong {
  font-size: 0.78rem;
  font-weight: 700;
}

.activity-copy small {
  margin-top: 0.12rem;
  color: #64748b;
  font-size: 0.64rem;
  font-weight: 600;
}

.course-activity-link > i {
  flex: 0 0 auto;
  color: #94a3b8;
  font-size: 0.68rem;
}

.course-activity-link.is-current > i {
  color: #0b6f5f;
}

.next-card {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 1.05rem 1.15rem;
  border-radius: 16px;
  background:
    radial-gradient(circle at 100% 0%, rgba(94, 234, 212, 0.2), transparent 42%),
    linear-gradient(145deg, #143643 0%, #0d3d42 100%);
  color: #fff;
  text-decoration: none;
  box-shadow: 0 16px 30px -22px rgba(13, 42, 54, 0.7);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.next-card:hover {
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 20px 34px -22px rgba(13, 42, 54, 0.8);
}

.next-card:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.5);
  outline-offset: 3px;
}

.next-card .side-kicker {
  margin-bottom: 0.15rem;
  color: #99f6e4;
}

.next-card strong {
  color: #fff;
  font-size: 0.95rem;
  font-weight: 800;
  line-height: 1.35;
}

.next-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.3rem;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.73rem;
  font-weight: 600;
}

.next-meta i {
  color: #5eead4;
  transition: transform 0.18s ease;
}

.next-card:hover .next-meta i {
  transform: translateX(3px);
}

/* ---------- No encontrado ---------- */
.not-found-card {
  max-width: 560px;
  margin: 2rem auto;
  padding: 2rem 1.5rem;
  border: 1px solid #e3eaf1;
  border-radius: 18px;
  background: #fff;
  text-align: center;
  box-shadow: 0 12px 32px -26px rgba(15, 23, 42, 0.4);
}

.not-found-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 0.8rem;
  border-radius: 14px;
  background: #e4f7f3;
  color: #0f8f7a;
  font-size: 1.4rem;
}

.not-found-card h1 {
  margin: 0 0 0.5rem;
  color: var(--ink);
  font-size: 1.4rem;
  font-weight: 800;
}

.not-found-card p {
  margin: 0 auto 1.2rem;
  max-width: 30rem;
  color: #5b6b7c;
  font-size: 0.88rem;
  line-height: 1.65;
}

.btn-home {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.62rem 1rem;
  border-radius: 10px;
  background: #0f6b64;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
}

.btn-home:hover {
  background: #0c5b55;
  color: #fff;
}

/* ---------- Adaptación ---------- */
@media (max-width: 1199.98px) {
  .lab-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'stage'
      'side'
      'formula';
  }
}

@media (max-width: 575.98px) {
  .lab-view {
    gap: 1rem;
  }

  .stage-card {
    padding: 0.5rem;
  }

  .result-card,
  .controls-card,
  .formula-card,
  .side-card {
    padding: 1.1rem 1.05rem;
    border-radius: 16px;
  }

  .result-value {
    font-size: clamp(2.4rem, 12vw, 3rem);
  }

  .formula-hero {
    padding: 0.9rem 0.75rem;
  }

  .formula-main {
    font-size: clamp(1.02rem, 4.8vw, 1.3rem);
  }

  .origin-box {
    padding: 0.75rem;
  }
}

@media (max-width: 360px) {
  .result-stats {
    gap: 0.3rem;
  }

  .result-stats dt {
    font-size: 0.57rem;
    letter-spacing: 0.02em;
  }

  .result-stats dd {
    font-size: 0.8rem;
  }
}
</style>
