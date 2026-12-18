<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import HeightScene from '../components/HeightScene.vue'
import { GRAVITY, flightTime, heightAt, maxHeight, velocityAt } from '../lib/physics.js'
import { formatDecimal, formatSigned } from '../lib/format.js'

const DEFAULTS = { h0: 30, v0: 5, t: 2 }
const LIMITS = { h0Min: 10, h0Max: 80, v0Min: -15, v0Max: 15 }

const h0 = ref(DEFAULTS.h0)
const v0 = ref(DEFAULTS.v0)
const time = ref(DEFAULTS.t)
const playing = ref(false)
const sceneFailed = ref(false)

let rafId = null
let lastTs = 0

const presets = [
  { id: 'drop', label: 'Soltar', value: 0, icon: 'bi-dash-circle' },
  { id: 'up', label: 'Hacia arriba', value: 8, icon: 'bi-arrow-up-circle' },
  { id: 'down', label: 'Hacia abajo', value: -6, icon: 'bi-arrow-down-circle' },
]

const tFlight = computed(() => flightTime(h0.value, v0.value))
const height = computed(() => heightAt(h0.value, v0.value, time.value))
const velocity = computed(() => velocityAt(v0.value, time.value))
const apex = computed(() => maxHeight(h0.value, v0.value))
const atLanding = computed(() => time.value >= tFlight.value - 0.004)
const progress = computed(() => (tFlight.value > 0 ? Math.min(1, time.value / tFlight.value) : 0))
// El último punto del deslizador siempre lleva al suelo, aunque el vuelo no sea múltiplo de 0,1 s.
const sliderMax = computed(() => {
  if (tFlight.value <= 0) return 0
  return Math.max(0.1, Math.floor(tFlight.value * 10 + 1e-9) / 10)
})

const heightLabel = computed(() => formatDecimal(height.value, 2))
const timeLabel = computed(() => formatDecimal(time.value, 2))
const flightLabel = computed(() => formatDecimal(tFlight.value, 2))
const apexLabel = computed(() => formatDecimal(apex.value, 2))
const velocityLabel = computed(() => formatSigned(velocity.value, 1))
const h0Label = computed(() => formatDecimal(h0.value, 0))
const v0Label = computed(() => formatSigned(v0.value, 0))
const gravityLabel = computed(() => formatDecimal(GRAVITY, 2))
const halfGravityLabel = computed(() => formatDecimal(GRAVITY / 2, 2))

const h0Fill = computed(() => `${((h0.value - LIMITS.h0Min) / (LIMITS.h0Max - LIMITS.h0Min)) * 100}%`)
const v0Fill = computed(() => `${((v0.value - LIMITS.v0Min) / (LIMITS.v0Max - LIMITS.v0Min)) * 100}%`)
const timeFill = computed(() => `${progress.value * 100}%`)

const motionState = computed(() => {
  if (atLanding.value) return { key: 'landed', label: 'En el suelo', icon: 'bi-check2-circle' }
  if (time.value <= 0.0001) {
    if (v0.value > 0) return { key: 'up', label: 'Empieza a subir', icon: 'bi-arrow-up' }
    if (v0.value < 0) return { key: 'down', label: 'Empieza a bajar', icon: 'bi-arrow-down' }
    return { key: 'rest', label: 'Se deja caer', icon: 'bi-arrow-down' }
  }
  if (Math.abs(velocity.value) < 0.12) return { key: 'apex', label: 'En el punto más alto', icon: 'bi-stars' }
  return velocity.value > 0
    ? { key: 'up', label: 'Subiendo', icon: 'bi-arrow-up' }
    : { key: 'down', label: 'Bajando', icon: 'bi-arrow-down' }
})

const v0Hint = computed(() => {
  if (v0.value > 0) return { text: 'Se lanza hacia arriba', icon: 'bi-arrow-up-circle' }
  if (v0.value < 0) return { text: 'Se lanza hacia abajo', icon: 'bi-arrow-down-circle' }
  return { text: 'Se suelta sin impulso', icon: 'bi-dash-circle' }
})

const velocityNote = computed(() => {
  if (atLanding.value) return 'El objeto ya ha llegado al suelo.'
  if (time.value <= 0.0001 && v0.value === 0) return 'Se suelta sin impulso: empieza a caer.'
  if (Math.abs(velocity.value) < 0.12) return 'En el punto más alto, la velocidad es 0 m/s.'
  return velocity.value > 0 ? 'Velocidad positiva: el objeto sube.' : 'Velocidad negativa: el objeto baja.'
})

const substitution = computed(() => {
  const t = formatDecimal(time.value, 2)
  const start = formatDecimal(h0.value, 2)
  const speed = v0.value
  const speedPart =
    speed === 0
      ? `+ 0 · ${t}`
      : speed > 0
        ? `+ ${formatDecimal(speed, 2)} · ${t}`
        : `− ${formatDecimal(Math.abs(speed), 2)} · ${t}`
  return `${start} ${speedPart} − ${halfGravityLabel.value} · ${t}²`
})

const resultLine = computed(() => `h = ${heightLabel.value} m`)

const playIcon = computed(() => {
  if (playing.value) return 'bi-pause-fill'
  return atLanding.value ? 'bi-arrow-counterclockwise' : 'bi-play-fill'
})

const playText = computed(() => {
  if (playing.value) return 'Pausar'
  return atLanding.value ? 'Volver a lanzar' : 'Reproducir'
})

function pause() {
  playing.value = false
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function onTimeInput(event) {
  pause()
  const value = Number(event.target.value)
  time.value = value >= sliderMax.value ? tFlight.value : value
}

function tick(now) {
  if (!playing.value) return
  const dt = Math.min((now - lastTs) / 1000, 0.05)
  lastTs = now
  const next = time.value + dt

  if (next >= tFlight.value) {
    time.value = tFlight.value
    pause()
    return
  }

  time.value = Math.round(next * 100) / 100
  rafId = requestAnimationFrame(tick)
}

function togglePlay() {
  if (playing.value) {
    pause()
    return
  }
  if (atLanding.value) time.value = 0
  playing.value = true
  lastTs = performance.now()
  rafId = requestAnimationFrame(tick)
}

function applyPreset(preset) {
  pause()
  v0.value = preset.value
}

function resetAll() {
  pause()
  h0.value = DEFAULTS.h0
  v0.value = DEFAULTS.v0
  time.value = DEFAULTS.t
}

watch([h0, v0], () => {
  if (time.value > tFlight.value) time.value = tFlight.value
})

onBeforeUnmount(pause)
</script>

<template>
  <div class="activity-view">
    <header class="activity-heading">
      <div class="heading-copy">
        <div class="heading-tags">
          <span class="tag tag-subject"><i class="bi bi-mortarboard-fill" aria-hidden="true"></i> Física · 1º ESO</span>
          <span class="tag">Lanzamiento vertical</span>
        </div>
        <h1>¿A qué altura está el objeto?</h1>
        <p>
          Lánzalo desde la azotea, juega con los datos y comprueba con la fórmula a qué altura estará en un
          instante <em>t</em>.
        </p>
      </div>
      <RouterLink to="/" class="back-link">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
        Volver al inicio
      </RouterLink>
    </header>

    <div class="activity-layout">
      <div class="area-sim">
        <section class="sim-card" aria-label="Simulación del lanzamiento">
          <div class="sim-stage">
            <HeightScene :h0="h0" :v0="v0" :time="time" :height="height" @unavailable="sceneFailed = true" />
            <span v-if="!sceneFailed" class="stage-badge" aria-hidden="true">
              <i class="bi bi-bounding-box"></i>
              Vista 3D
            </span>
          </div>

          <div class="transport">
            <button
              type="button"
              class="play-btn"
              :class="{ 'is-playing': playing }"
              :aria-label="playText"
              @click="togglePlay"
            >
              <i :class="playIcon" aria-hidden="true"></i>
              <span>{{ playText }}</span>
            </button>

            <div class="time-control">
              <div class="time-row">
                <label for="time-range" class="time-label">Tiempo <span>t</span></label>
                <output for="time-range" class="time-value">
                  {{ timeLabel }} s
                  <span class="time-total">/ {{ flightLabel }} s</span>
                </output>
              </div>
              <input
                id="time-range"
                type="range"
                class="range range-orange"
                min="0"
                :max="sliderMax"
                step="0.1"
                :value="Math.min(time, sliderMax)"
                :style="{ '--fill': timeFill }"
                :aria-valuetext="`${timeLabel} segundos`"
                @input="onTimeInput"
              />
            </div>
          </div>
        </section>
      </div>

      <div class="area-side">
        <div class="side-stack">
          <section class="result-card" aria-labelledby="result-kicker">
            <div class="result-head">
              <span id="result-kicker" class="result-kicker">Altura en ese instante</span>
              <span class="motion-pill" :class="`is-${motionState.key}`">
                <i :class="motionState.icon" aria-hidden="true"></i>
                {{ motionState.label }}
              </span>
            </div>

            <div class="result-value">
              {{ heightLabel }}<span>m</span>
            </div>
            <p class="result-sub">
              cuando han pasado <strong>{{ timeLabel }} s</strong> desde el lanzamiento
            </p>

            <dl class="result-stats">
              <div>
                <dt>Velocidad</dt>
                <dd>{{ velocityLabel }} <small>m/s</small></dd>
              </div>
              <div>
                <dt>Altura máx.</dt>
                <dd>{{ apexLabel }} <small>m</small></dd>
              </div>
              <div>
                <dt>Vuelo total</dt>
                <dd>{{ flightLabel }} <small>s</small></dd>
              </div>
            </dl>

            <p class="result-note">
              <i class="bi bi-info-circle" aria-hidden="true"></i>
              <span>{{ velocityNote }}</span>
            </p>
          </section>

          <section class="controls-card" aria-labelledby="controls-title">
            <div class="card-heading">
              <span class="heading-icon" aria-hidden="true"><i class="bi bi-sliders2"></i></span>
              <div>
                <h2 id="controls-title">Juega con los datos</h2>
                <p>Mueve los controles y mira qué pasa en la simulación.</p>
              </div>
            </div>

            <div class="control-group">
              <div class="control-head">
                <label for="h0-range">Altura del edificio <span class="var">h₀</span></label>
                <output for="h0-range" class="control-value">{{ h0Label }} m</output>
              </div>
              <input
                id="h0-range"
                v-model.number="h0"
                type="range"
                class="range"
                :min="LIMITS.h0Min"
                :max="LIMITS.h0Max"
                step="1"
                :style="{ '--fill': h0Fill }"
                :aria-valuetext="`${h0Label} metros`"
                @input="pause"
              />
              <div class="range-ends" aria-hidden="true">
                <span>{{ LIMITS.h0Min }} m</span>
                <span>{{ LIMITS.h0Max }} m</span>
              </div>
            </div>

            <div class="control-group">
              <div class="control-head">
                <label for="v0-range">Velocidad inicial <span class="var">v₀</span></label>
                <output for="v0-range" class="control-value">{{ v0Label }} m/s</output>
              </div>
              <input
                id="v0-range"
                v-model.number="v0"
                type="range"
                class="range"
                :min="LIMITS.v0Min"
                :max="LIMITS.v0Max"
                step="1"
                :style="{ '--fill': v0Fill }"
                :aria-valuetext="`${v0Label} metros por segundo`"
                @input="pause"
              />
              <div class="range-ends" aria-hidden="true">
                <span><i class="bi bi-arrow-down"></i> Hacia abajo</span>
                <span>Hacia arriba <i class="bi bi-arrow-up"></i></span>
              </div>
              <p class="v0-hint">
                <i :class="v0Hint.icon" aria-hidden="true"></i>
                {{ v0Hint.text }}
              </p>
            </div>

            <div class="presets">
              <span class="presets-label">Prueba con</span>
              <div class="preset-buttons">
                <button
                  v-for="preset in presets"
                  :key="preset.id"
                  type="button"
                  class="preset-btn"
                  :class="{ 'is-active': v0 === preset.value }"
                  :aria-pressed="v0 === preset.value"
                  @click="applyPreset(preset)"
                >
                  <i :class="preset.icon" aria-hidden="true"></i>
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <div class="controls-foot">
              <button type="button" class="reset-btn" @click="resetAll">
                <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
                Restablecer
              </button>
              <span class="control-tip">Los cambios se aplican al instante.</span>
            </div>
          </section>
        </div>
      </div>

      <div class="area-formula">
        <section class="formula-card" aria-labelledby="formula-title">
          <div class="card-heading">
            <span class="heading-icon heading-icon--orange" aria-hidden="true"><i class="bi bi-calculator"></i></span>
            <div>
              <h2 id="formula-title">La fórmula, paso a paso</h2>
              <p>Así se calcula la altura en cualquier instante.</p>
            </div>
          </div>

          <div class="formula-hero">
            <div class="formula-ribbon">Altura en función del tiempo</div>
            <div
              class="formula-main"
              role="math"
              aria-label="h de t igual a h sub cero más v sub cero por t menos un medio por g por t al cuadrado"
            >
              <span class="math-upright">h(t)</span> = h<sub>0</sub> + v<sub>0</sub> · t −
              <span class="frac" aria-hidden="true"><span>1</span><span>2</span></span>
              · g · t<sup>2</sup>
            </div>
            <p class="formula-applied">
              Con g = {{ gravityLabel }} m/s² →
              <span>h = h₀ + v₀ · t − {{ halfGravityLabel }} · t²</span>
            </p>
          </div>

          <ol class="formula-steps">
            <li>
              <span class="step-index" aria-hidden="true">1</span>
              <div>
                <span class="step-label">Escribimos la fórmula adaptada</span>
                <span class="math-line">h = h₀ + v₀ · t − {{ halfGravityLabel }} · t²</span>
              </div>
            </li>
            <li>
              <span class="step-index" aria-hidden="true">2</span>
              <div>
                <span class="step-label">Sustituimos por nuestros números</span>
                <span class="math-line">h = {{ substitution }}</span>
              </div>
            </li>
            <li class="is-result">
              <span class="step-index" aria-hidden="true">3</span>
              <div>
                <span class="step-label">Resultado</span>
                <span class="math-line">{{ resultLine }}</span>
              </div>
            </li>
          </ol>

          <dl class="legend-grid">
            <div>
              <dt><span class="var">h₀</span> Altura inicial</dt>
              <dd>Desde dónde se lanza el objeto, en metros (m).</dd>
            </div>
            <div>
              <dt><span class="var">v₀</span> Velocidad inicial</dt>
              <dd>En m/s. Positiva si se lanza hacia arriba; negativa si se lanza hacia abajo.</dd>
            </div>
            <div>
              <dt><span class="var">t</span> Tiempo</dt>
              <dd>Segundos transcurridos desde el lanzamiento (s).</dd>
            </div>
            <div>
              <dt><span class="var">g</span> Gravedad</dt>
              <dd>{{ gravityLabel }} m/s². Por eso restamos {{ halfGravityLabel }} · t²: la gravedad tira hacia el suelo.</dd>
            </div>
          </dl>

          <p class="formula-note">
            <i class="bi bi-info-circle" aria-hidden="true"></i>
            <span>Tomamos el suelo como altura 0 y el sentido hacia arriba como positivo.</span>
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activity-view {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ---------- Cabecera ---------- */
.activity-heading {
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
  color: #64748b;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.tag-subject {
  border-color: #bfe6de;
  background: #e9f8f5;
  color: #0c7a68;
}

.activity-heading h1 {
  margin: 0 0 0.4rem;
  color: var(--ink);
  font-size: clamp(1.65rem, 2.5vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.heading-copy p {
  max-width: 46rem;
  margin: 0;
  color: #637587;
  font-size: 0.9rem;
  line-height: 1.65;
}

.heading-copy em {
  color: #0b6f5f;
  font-family: var(--font-math);
  font-weight: 700;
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

/* ---------- Rejilla de la actividad ---------- */
.activity-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.82fr) minmax(330px, 1fr);
  grid-template-areas:
    'sim side'
    'formula side';
  gap: 1.25rem;
  align-items: start;
}

.area-sim {
  grid-area: sim;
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

/* ---------- Simulación ---------- */
.sim-card {
  padding: 0.65rem;
  border: 1px solid #e3eaf1;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 32px -26px rgba(15, 23, 42, 0.4);
}

.sim-stage {
  position: relative;
  width: 100%;
  min-height: 280px;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 13px;
  background: #bfe6fa;
}

.stage-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.62rem;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  color: #244554;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.28);
  backdrop-filter: blur(6px);
}

.stage-badge i {
  color: #0f8f7a;
  font-size: 0.8rem;
}

.transport {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem 1.1rem;
  padding: 0.9rem 0.6rem 0.35rem;
}

.play-btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.42rem;
  padding: 0.62rem 1rem 0.62rem 0.85rem;
  border: 0;
  border-radius: 999px;
  background: #0f6b64;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 10px 20px -12px rgba(15, 107, 100, 0.75);
  transition: background-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
}

.play-btn i {
  font-size: 0.98rem;
  line-height: 1;
}

.play-btn:hover {
  background: #0c5b55;
  transform: translateY(-1px);
}

.play-btn.is-playing {
  background: #e85d22;
  box-shadow: 0 10px 20px -12px rgba(232, 93, 34, 0.75);
}

.play-btn.is-playing:hover {
  background: #cf4f19;
}

.play-btn:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.45);
  outline-offset: 2px;
}

.time-control {
  flex: 1 1 210px;
  min-width: 0;
}

.time-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.1rem;
}

.time-label {
  margin: 0;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 700;
}

.time-label span,
.var {
  color: #0b6f5f;
  font-family: var(--font-math);
  font-size: 0.95em;
  font-style: italic;
  font-weight: 700;
}

.time-value {
  color: #0f766e;
  font-size: 0.8rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.time-total {
  color: #64748b;
  font-weight: 600;
}

/* Deslizadores */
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

.range-orange {
  --fill-color: #ff7a3d;
  --thumb-color: #ff6b2c;
}

.range-orange:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px rgba(255, 107, 44, 0.28);
}

.range-orange:focus-visible::-moz-range-thumb {
  box-shadow: 0 0 0 4px rgba(255, 107, 44, 0.28);
}

/* ---------- Tarjeta de resultado ---------- */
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

.motion-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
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

.motion-pill.is-up {
  border-color: rgba(94, 234, 212, 0.26);
  background: rgba(94, 234, 212, 0.15);
  color: #99f6e4;
}

.motion-pill.is-down {
  border-color: rgba(255, 138, 84, 0.3);
  background: rgba(255, 138, 84, 0.16);
  color: #ffd0b8;
}

.motion-pill.is-apex {
  border-color: rgba(253, 224, 71, 0.25);
  background: rgba(253, 224, 71, 0.14);
  color: #fde68a;
}

.result-value {
  position: relative;
  z-index: 1;
  margin: 0.6rem 0 0.1rem;
  font-size: clamp(2.55rem, 3.6vw, 3.3rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.result-value span {
  margin-left: 0.14em;
  color: #99f6e4;
  font-size: 0.42em;
  font-weight: 700;
  letter-spacing: 0;
}

.result-sub {
  position: relative;
  z-index: 1;
  margin: 0 0 1.05rem;
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.79rem;
  line-height: 1.5;
}

.result-sub strong {
  color: #fff;
  font-weight: 700;
}

.result-stats {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.55rem;
  margin: 0;
  padding-top: 0.95rem;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.result-stats dt {
  margin-bottom: 0.2rem;
  color: rgba(255, 255, 255, 0.56);
  font-size: 0.63rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  white-space: nowrap;
}

.result-stats dd {
  margin: 0;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.result-stats small {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.68em;
  font-weight: 600;
}

.result-note {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0.8rem 0 0;
  padding-top: 0.7rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.74rem;
  line-height: 1.45;
}

.result-note i {
  flex: 0 0 auto;
  margin-top: 0.08rem;
  color: #5eead4;
}

/* ---------- Controles ---------- */
.controls-card,
.formula-card {
  padding: 1.3rem 1.35rem;
  border: 1px solid #e3eaf1;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 32px -26px rgba(15, 23, 42, 0.4);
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
  font-size: 0.81rem;
  font-weight: 700;
}

.control-value {
  flex: 0 0 auto;
  padding: 0.18rem 0.52rem;
  border: 1px solid #d4ece7;
  border-radius: 8px;
  background: #f0f9f7;
  color: #0b6f5f;
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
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
}

.range-ends i {
  font-size: 0.72rem;
}

.v0-hint {
  display: flex;
  align-items: center;
  gap: 0.38rem;
  margin: 0.5rem 0 0;
  padding: 0.4rem 0.55rem;
  border: 1px solid #ffe3d3;
  border-radius: 8px;
  background: #fff7f2;
  color: #98491f;
  font-size: 0.73rem;
  font-weight: 600;
  line-height: 1.35;
}

.v0-hint i {
  flex: 0 0 auto;
  color: #e85d22;
  font-size: 0.85rem;
}

.presets {
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid #eef2f6;
}

.presets-label {
  display: block;
  margin-bottom: 0.45rem;
  color: #5b6b7c;
  font-size: 0.67rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.preset-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.preset-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.64rem;
  border: 1px solid #dce5ee;
  border-radius: 999px;
  background: #fff;
  color: #526275;
  font-size: 0.73rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.preset-btn i {
  font-size: 0.8rem;
}

.preset-btn:hover {
  border-color: #9ad9cd;
  background: #f4fbf9;
  color: #0c7a68;
}

.preset-btn.is-active {
  border-color: #1ab394;
  background: #e4f7f3;
  color: #0b6f5f;
}

.preset-btn:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.35);
  outline-offset: 2px;
}

.controls-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
  margin-top: 0.9rem;
  padding-top: 0.8rem;
  border-top: 1px solid #eef2f6;
}

.reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.66rem;
  border: 1px solid #dce5ee;
  border-radius: 9px;
  background: #fff;
  color: #526275;
  font-size: 0.74rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.reset-btn:hover {
  border-color: #9ad9cd;
  background: #f4fbf9;
  color: #0c7a68;
}

.reset-btn:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.35);
  outline-offset: 2px;
}

.control-tip {
  flex: 1 1 120px;
  color: #64748b;
  font-size: 0.69rem;
  line-height: 1.35;
  text-align: right;
}

/* ---------- Fórmula ---------- */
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
  font-size: clamp(1.12rem, 2.05vw, 1.72rem);
  font-style: italic;
  font-weight: 600;
  line-height: 1.45;
  white-space: nowrap;
}

.math-upright {
  font-style: normal;
}

.formula-main sub,
.formula-main sup {
  font-size: 0.62em;
  font-style: normal;
  line-height: 0;
}

.frac {
  display: inline-flex;
  flex-direction: column;
  margin: 0 0.12em;
  font-size: 0.64em;
  font-style: normal;
  line-height: 1.02;
  text-align: center;
  vertical-align: middle;
  transform: translateY(-0.1em);
}

.frac span:first-child {
  padding: 0 0.2em 0.03em;
  border-bottom: 1.5px solid currentColor;
}

.frac span:last-child {
  padding: 0.03em 0.2em 0;
}

.formula-applied {
  margin: 0.45rem 0 0;
  color: #64748b;
  font-size: 0.78rem;
  line-height: 1.6;
}

.formula-applied span {
  color: #0e5e5c;
  font-family: var(--font-math);
  font-size: 1.08em;
  font-weight: 700;
  white-space: nowrap;
}

.formula-steps {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0 0 1rem;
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
  line-height: 1.45;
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

.formula-steps li.is-result .math-line {
  color: #c2410c;
  font-weight: 700;
}

.formula-steps li.is-result .step-label {
  color: #b8683f;
}

.legend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem 1.3rem;
  margin: 0;
  padding-top: 0.95rem;
  border-top: 1px solid #eef2f6;
}

.legend-grid dt {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  margin-bottom: 0.15rem;
  color: #1e3344;
  font-size: 0.77rem;
  font-weight: 700;
  line-height: 1.35;
}

.legend-grid dt .var {
  font-size: 1.05rem;
}

.legend-grid dd {
  margin: 0;
  color: #5b6b7c;
  font-size: 0.74rem;
  line-height: 1.55;
}

.formula-note {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin: 0.95rem 0 0;
  color: #5b6b7c;
  font-size: 0.73rem;
  line-height: 1.5;
}

.formula-note i {
  flex: 0 0 auto;
  margin-top: 0.08rem;
  color: #0f8f7a;
}

/* ---------- Adaptación ---------- */
@media (max-width: 1199.98px) {
  .activity-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'sim'
      'side'
      'formula';
  }

  .side-stack {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 1.25rem;
  }
}

@media (max-width: 767.98px) {
  .side-stack {
    grid-template-columns: minmax(0, 1fr);
  }

  .sim-stage {
    min-height: 0;
    aspect-ratio: 1 / 1;
  }

  .legend-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.7rem;
  }

  .formula-hero {
    padding: 0.9rem 0.75rem;
  }
}

@media (max-width: 575.98px) {
  .activity-heading {
    align-items: flex-start;
  }

  .activity-view {
    gap: 1rem;
  }

  .sim-card {
    padding: 0.5rem;
  }

  .transport {
    padding: 0.8rem 0.4rem 0.3rem;
  }

  .play-btn {
    padding: 0.58rem 0.86rem 0.58rem 0.75rem;
    font-size: 0.79rem;
  }

  .result-card,
  .controls-card,
  .formula-card {
    padding: 1.1rem 1.05rem;
    border-radius: 16px;
  }

  .result-value {
    font-size: clamp(2.4rem, 12vw, 3rem);
  }

  .formula-main {
    font-size: clamp(1rem, 4.8vw, 1.25rem);
    letter-spacing: -0.01em;
  }

  .formula-applied span {
    white-space: normal;
  }

  .control-tip {
    text-align: left;
  }
}

@media (max-width: 360px) {
  .result-stats {
    gap: 0.3rem;
  }

  .result-stats dt {
    font-size: 0.58rem;
    letter-spacing: 0.02em;
  }

  .result-stats dd {
    font-size: 0.83rem;
  }
}
</style>
