<script setup>
import { featuredActivity, subjects, totalActivities, totalCourses } from '../data/courses.js'
import SubjectIcon from '../components/SubjectIcon.vue'

const steps = [
  { title: 'Elige una actividad', text: 'Cada curso tiene cuatro: una simulación o un laboratorio de fórmulas.' },
  { title: 'Mueve los datos', text: 'Cambia los controles y mira en directo qué pasa con el resultado y la escena.' },
  { title: 'Entiende la fórmula', text: 'Descubre de dónde sale, cómo se sustituye con tus datos y por qué funciona.' },
]

function activityCount(subject) {
  return subject.courses.reduce((total, course) => total + course.activities.length, 0)
}

function firstActivityRoute(course) {
  return course.activities[0]?.route || '/'
}

function firstSubjectRoute(subject) {
  return firstActivityRoute(subject.courses[0])
}
</script>

<template>
  <div class="home-view">
    <section class="hero-panel">
      <div class="hero-copy">
        <span class="hero-eyebrow">
          <i class="bi bi-stars" aria-hidden="true"></i>
          Física y Química para ESO
        </span>
        <h1>Entiende las fórmulas. <span>Experimenta con ellas.</span></h1>
        <p class="hero-text">
          PhysLab convierte los ejercicios de siempre en simulaciones y laboratorios interactivos. Mueve los
          datos, mira qué ocurre y entiende de dónde sale cada fórmula.
        </p>
        <div class="hero-actions">
          <RouterLink :to="featuredActivity.route" class="btn-hero">
            Probar la simulación
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
          <ul class="hero-points">
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> Sin registro</li>
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> En tu navegador</li>
          </ul>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <svg viewBox="0 0 500 380" class="hero-svg" focusable="false">
          <defs>
            <linearGradient id="hero-wall" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#fcf3e6" />
              <stop offset="1" stop-color="#e8d5b8" />
            </linearGradient>
            <linearGradient id="hero-glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#a9def8" />
              <stop offset="1" stop-color="#5ca7d8" />
            </linearGradient>
            <radialGradient id="hero-ball" cx="35%" cy="30%" r="75%">
              <stop offset="0" stop-color="#ffb38a" />
              <stop offset="0.45" stop-color="#ff7a3d" />
              <stop offset="1" stop-color="#e85012" />
            </radialGradient>
            <filter id="hero-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>

          <!-- nubes -->
          <g fill="#ffffff" opacity="0.12">
            <ellipse cx="82" cy="64" rx="44" ry="12" />
            <ellipse cx="108" cy="54" rx="26" ry="11" />
            <ellipse cx="414" cy="48" rx="38" ry="10" />
            <ellipse cx="392" cy="40" rx="22" ry="9" />
          </g>

          <!-- suelo -->
          <ellipse cx="250" cy="338" rx="208" ry="11" fill="#04151c" opacity="0.28" />
          <path d="M32 332 H468" fill="none" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 9" />

          <!-- edificio -->
          <rect x="78" y="132" width="124" height="200" rx="6" fill="url(#hero-wall)" />
          <rect x="68" y="122" width="160" height="13" rx="4" fill="#1ab394" />
          <rect x="224" y="122" width="58" height="12" rx="4" fill="#12a087" />
          <rect x="78" y="132" width="124" height="6" fill="#d8c4a5" opacity="0.65" />

          <g>
            <rect x="95" y="147" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="147" width="30" height="13" rx="2.5" fill="#ffd98a" />
            <rect x="95" y="173" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="173" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="95" y="199" width="30" height="13" rx="2.5" fill="#ffd98a" opacity="0.85" />
            <rect x="155" y="199" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="95" y="225" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="225" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="95" y="251" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="251" width="30" height="13" rx="2.5" fill="#ffd98a" opacity="0.85" />
            <rect x="95" y="277" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="277" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="95" y="303" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
            <rect x="155" y="303" width="30" height="13" rx="2.5" fill="url(#hero-glass)" />
          </g>
          <rect x="140" y="306" width="22" height="26" rx="3" fill="#155e63" />
          <rect x="131" y="300" width="40" height="7" rx="3" fill="#1ab394" />
          <g fill="#ffffff" opacity="0.28">
            <path d="M98 148 h9 l-7 11 h-9 z" />
            <path d="M98 174 h9 l-7 11 h-9 z" />
            <path d="M158 174 h9 l-7 11 h-9 z" />
            <path d="M98 252 h9 l-7 11 h-9 z" />
            <path d="M98 304 h9 l-7 11 h-9 z" />
          </g>

          <!-- regla de altura -->
          <g class="hero-ruler">
            <line x1="424" y1="96" x2="424" y2="322" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round" />
            <g stroke="#ffffff" stroke-opacity="0.4" stroke-width="2" stroke-linecap="round">
              <line x1="424" y1="122" x2="434" y2="122" />
              <line x1="424" y1="189" x2="434" y2="189" />
              <line x1="424" y1="255" x2="434" y2="255" />
              <line x1="424" y1="322" x2="434" y2="322" />
            </g>
            <g fill="#ffffff" fill-opacity="0.58" font-family="'Open Sans', sans-serif" font-size="12" font-weight="700">
              <text x="440" y="126">30 m</text>
              <text x="440" y="193">20 m</text>
              <text x="440" y="259">10 m</text>
              <text x="440" y="326">0 m</text>
            </g>
          </g>

          <!-- trayectoria -->
          <line x1="253" y1="62" x2="253" y2="321" stroke="#5eead4" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 11" opacity="0.65" />
          <line x1="253" y1="122" x2="253" y2="198" stroke="#ff8a54" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9" opacity="0.9" />

          <!-- pelota -->
          <circle cx="253" cy="198" r="28" fill="#ff7a3d" opacity="0.4" filter="url(#hero-glow)" />
          <circle cx="253" cy="198" r="13.5" fill="url(#hero-ball)" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" />
          <ellipse cx="248.5" cy="193" rx="4" ry="2.6" fill="#ffffff" opacity="0.6" transform="rotate(-28 248.5 193)" />

          <!-- flecha de altura -->
          <g opacity="0.85">
            <line x1="310" y1="122" x2="310" y2="198" stroke="#ffb38a" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5" />
            <path d="M310 122 l-5 8 h10 z" fill="#ffb38a" />
            <path d="M310 198 l-5 -8 h10 z" fill="#ffb38a" />
            <rect x="320" y="149" width="64" height="23" rx="11.5" fill="#062b31" fill-opacity="0.72" />
            <text x="352" y="165" text-anchor="middle" fill="#ffd7c2" font-family="'Open Sans', sans-serif" font-size="11.5" font-weight="700">20,4 m</text>
          </g>
        </svg>

        <div class="floating-formula">
          <span class="formula-dot"></span>
          h = h₀ + v₀ · t − 4,9 · t²
        </div>
        <div class="floating-chip chip-v0">
          <i class="bi bi-arrow-up-right"></i> v₀ = +5 m/s
        </div>
        <div class="floating-chip chip-time">
          <i class="bi bi-stopwatch"></i> t = 2 s
        </div>
      </div>
    </section>

    <section class="home-section" aria-labelledby="actividades-title">
      <div class="section-head">
        <div>
          <span class="section-kicker">Actividades interactivas</span>
          <h2 id="actividades-title">Aprende viendo qué pasa</h2>
        </div>
        <p class="section-lead">
          Elige una actividad, mueve los datos y comprueba la fórmula paso a paso.
        </p>
      </div>

      <div class="row g-4 align-items-start">
        <div class="col-lg-5">
          <RouterLink :to="featuredActivity.route" class="activity-feature card">
            <div class="feature-top">
              <span class="feature-badge">
                <i class="bi bi-lightning-charge-fill" aria-hidden="true"></i>
                Simulación 3D
              </span>
              <span class="feature-meta">{{ featuredActivity.subject }} · {{ featuredActivity.course }}</span>
            </div>

            <div class="feature-art" aria-hidden="true">
              <svg viewBox="0 0 330 150" class="feature-svg" focusable="false">
                <defs>
                  <linearGradient id="feat-wall" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="#1d4b5b" />
                    <stop offset="1" stop-color="#123847" />
                  </linearGradient>
                  <radialGradient id="feat-ball" cx="35%" cy="30%" r="75%">
                    <stop offset="0" stop-color="#ffbe9a" />
                    <stop offset="0.5" stop-color="#ff7a3d" />
                    <stop offset="1" stop-color="#e85012" />
                  </radialGradient>
                </defs>
                <g stroke="#0f8f7a" stroke-opacity="0.18" stroke-width="1">
                  <path d="M0 30 H330 M0 60 H330 M0 90 H330 M0 120 H330" />
                  <path d="M55 0 V150 M110 0 V150 M165 0 V150 M220 0 V150 M275 0 V150" stroke-dasharray="2 6" />
                </g>
                <ellipse cx="160" cy="136" rx="130" ry="6" fill="#0c5f5c" opacity="0.13" />
                <line x1="20" y1="130" x2="310" y2="130" stroke="#0f8f7a" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7" />

                <rect x="46" y="54" width="68" height="76" rx="4" fill="url(#feat-wall)" />
                <rect x="40" y="47" width="80" height="9" rx="3" fill="#1ab394" />
                <rect x="118" y="47" width="30" height="8" rx="3" fill="#159c84" />
                <g fill="#7fd4ef" opacity="0.82">
                  <rect x="55" y="64" width="18" height="8" rx="1.5" />
                  <rect x="86" y="64" width="18" height="8" rx="1.5" fill="#ffd98a" />
                  <rect x="55" y="81" width="18" height="8" rx="1.5" />
                  <rect x="86" y="81" width="18" height="8" rx="1.5" />
                  <rect x="55" y="98" width="18" height="8" rx="1.5" fill="#ffd98a" />
                  <rect x="86" y="98" width="18" height="8" rx="1.5" />
                  <rect x="55" y="115" width="18" height="8" rx="1.5" />
                  <rect x="86" y="115" width="18" height="8" rx="1.5" />
                </g>

                <line x1="140" y1="26" x2="140" y2="124" stroke="#1ab394" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 8" opacity="0.7" />
                <line x1="140" y1="51" x2="140" y2="74" stroke="#ff8a54" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 7" />
                <circle cx="140" cy="74" r="20" fill="#ff7a3d" opacity="0.16" />
                <circle cx="140" cy="74" r="9.5" fill="url(#feat-ball)" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.5" />
                <ellipse cx="137" cy="70.5" rx="2.8" ry="1.8" fill="#ffffff" opacity="0.62" transform="rotate(-28 137 70.5)" />

                <g font-family="'Open Sans', sans-serif" font-weight="700">
                  <rect x="178" y="24" width="134" height="48" rx="10" fill="#ffffff" fill-opacity="0.86" />
                  <text x="190" y="40" fill="#0f766e" font-size="8.2" letter-spacing="0.06em">A LOS 2 s DE LANZARLO</text>
                  <text x="190" y="61" fill="#14313f" font-size="16">h = 20,4 m</text>
                </g>
                <g>
                  <line x1="292" y1="84" x2="292" y2="130" stroke="#0f8f7a" stroke-opacity="0.35" stroke-width="2" />
                  <g stroke="#0f8f7a" stroke-opacity="0.5" stroke-width="2" stroke-linecap="round">
                    <line x1="292" y1="92" x2="298" y2="92" />
                    <line x1="292" y1="111" x2="298" y2="111" />
                    <line x1="292" y1="130" x2="298" y2="130" />
                  </g>
                </g>
              </svg>
            </div>

            <div class="feature-body">
              <span class="feature-topic">{{ featuredActivity.topic }}</span>
              <h3>{{ featuredActivity.title }}</h3>
              <p>{{ featuredActivity.description }}</p>
            </div>

            <div class="feature-foot">
              <span class="feature-cta">
                Abrir actividad
                <i class="bi bi-arrow-right" aria-hidden="true"></i>
              </span>
              <span class="feature-duration">
                <i class="bi bi-clock" aria-hidden="true"></i>
                {{ featuredActivity.duration }}
              </span>
            </div>
          </RouterLink>
        </div>

        <div class="col-lg-7">
          <div class="row g-4">
            <div v-for="subject in subjects" :key="subject.id" class="col-md-6">
              <article class="subject-card card h-100" :class="`is-${subject.id}`">
                <div class="subject-top">
                  <span class="subject-icon" aria-hidden="true">
                    <SubjectIcon :name="subject.id" />
                  </span>
                  <div>
                    <h3>{{ subject.name }}</h3>
                    <p class="subject-tagline">{{ subject.tagline }}</p>
                  </div>
                </div>

                <p class="subject-desc">{{ subject.description }}</p>

                <ul class="course-pills" :aria-label="`Cursos de ${subject.name}`">
                  <li v-for="item in subject.courses" :key="item.key">
                    <RouterLink
                      :to="firstActivityRoute(item)"
                      class="course-pill"
                      :aria-label="`${item.label}: ${item.activities.length} actividades`"
                    >
                      {{ item.label }}
                      <span aria-hidden="true">{{ item.activities.length }}</span>
                    </RouterLink>
                  </li>
                </ul>

                <div class="subject-foot">
                  <span class="subject-status is-ready">
                    <span class="status-dot"></span>
                    {{ activityCount(subject) }} actividades en {{ subject.courses.length }} cursos
                  </span>
                  <RouterLink :to="firstSubjectRoute(subject)" class="subject-link">
                    Ver actividades <i class="bi bi-arrow-right" aria-hidden="true"></i>
                  </RouterLink>
                </div>
              </article>
            </div>

            <div class="col-12">
              <div class="steps-card">
                <div v-for="(step, index) in steps" :key="step.title" class="step-item">
                  <span class="step-num" aria-hidden="true">0{{ index + 1 }}</span>
                  <div>
                    <strong>{{ step.title }}</strong>
                    <p>{{ step.text }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="home-footnote">
        <i class="bi bi-grid-3x3-gap-fill" aria-hidden="true"></i>
        {{ totalActivities }} actividades interactivas en {{ totalCourses }} cursos de ESO: simulación 3D y laboratorios de fórmulas.
      </p>
    </section>
  </div>
</template>

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* ---------- Hero ---------- */
.hero-panel {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: 1.5rem;
  align-items: center;
  overflow: hidden;
  padding: 3rem 2.8rem;
  border-radius: 22px;
  color: #fff;
  background:
    radial-gradient(circle at 86% 12%, rgba(35, 198, 200, 0.3), transparent 34%),
    radial-gradient(circle at 12% 100%, rgba(26, 179, 148, 0.2), transparent 38%),
    linear-gradient(135deg, #153341 0%, #102c38 48%, #0d4247 100%);
  box-shadow: 0 22px 46px -24px rgba(13, 42, 54, 0.55);
}

.hero-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: linear-gradient(90deg, transparent 0%, #000 45%, #000 100%);
}

.hero-copy,
.hero-visual {
  position: relative;
  z-index: 1;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 1.1rem;
  padding: 0.38rem 0.8rem;
  border: 1px solid rgba(94, 234, 212, 0.26);
  border-radius: 999px;
  background: rgba(94, 234, 212, 0.09);
  color: #99f6e4;
  font-size: 0.73rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.hero-copy h1 {
  margin: 0 0 1.1rem;
  font-size: clamp(1.8rem, 3.05vw, 3rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.hero-copy h1 span {
  color: #5eead4;
}

.hero-text {
  max-width: 33rem;
  margin: 0 0 1.75rem;
  color: rgba(255, 255, 255, 0.78);
  font-size: 1rem;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.4rem;
}

.btn-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.82rem 1.35rem;
  border-radius: 11px;
  background: #1ab394;
  color: #fff;
  font-size: 0.94rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 12px 26px -8px rgba(26, 179, 148, 0.55);
  transition: background-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}

.btn-hero:hover {
  background: #20c7a5;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 16px 30px -8px rgba(26, 179, 148, 0.6);
}

.btn-hero:focus-visible {
  outline: 3px solid rgba(153, 246, 228, 0.85);
  outline-offset: 3px;
}

.btn-hero i {
  transition: transform 0.18s ease;
}

.btn-hero:hover i {
  transform: translateX(3px);
}

.hero-points {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.8rem;
  font-weight: 500;
}

.hero-points li {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.hero-points i {
  color: #5eead4;
  font-size: 0.9rem;
}

.hero-visual {
  min-width: 0;
}

.hero-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.floating-formula {
  position: absolute;
  top: 0;
  left: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.58rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  background: rgba(7, 27, 36, 0.72);
  color: #f8fafc;
  font-family: 'Cambria Math', 'STIX Two Math', Georgia, serif;
  font-size: clamp(0.78rem, 1.05vw, 0.98rem);
  font-style: italic;
  letter-spacing: 0.01em;
  white-space: nowrap;
  box-shadow: 0 12px 22px -12px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
}

.formula-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #ff8a54;
  box-shadow: 0 0 0 4px rgba(255, 138, 84, 0.18);
}

.floating-chip {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.62rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(7, 27, 36, 0.7);
  color: #e2f8f4;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 8px 18px -10px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
}

.floating-chip i {
  color: #5eead4;
}

.chip-v0 {
  top: 21%;
  right: 5%;
}

.chip-time {
  right: 3%;
  bottom: 19%;
}

/* ---------- Sección inferior ---------- */
.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.6rem 2rem;
  margin-bottom: 1.25rem;
}

.section-kicker {
  display: block;
  margin-bottom: 0.32rem;
  color: #0b6f5f;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.section-head h2 {
  margin: 0;
  color: #14313f;
  font-size: clamp(1.4rem, 2vw, 1.8rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.section-lead {
  max-width: 28rem;
  margin: 0;
  color: #64748b;
  font-size: 0.88rem;
  line-height: 1.6;
}

/* Actividad destacada */
.activity-feature {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.45rem;
  border: 1px solid #d9e9e5;
  border-radius: 18px;
  background: #fff;
  color: inherit;
  text-decoration: none;
  box-shadow: 0 10px 30px -22px rgba(15, 52, 62, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.activity-feature:hover {
  transform: translateY(-3px);
  border-color: #9ad9cd;
  color: inherit;
  box-shadow: 0 22px 40px -24px rgba(15, 52, 62, 0.45);
}

.activity-feature:focus-visible {
  outline: 3px solid rgba(26, 179, 148, 0.45);
  outline-offset: 3px;
}

.feature-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.feature-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  background: #e4f7f3;
  color: #0c7a68;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.feature-badge i {
  font-size: 0.72rem;
}

.feature-meta {
  color: #64748b;
  font-size: 0.76rem;
  font-weight: 600;
}

.feature-art {
  overflow: hidden;
  border: 1px solid #d7ece7;
  border-radius: 14px;
  background:
    radial-gradient(circle at 18% 15%, rgba(26, 179, 148, 0.16), transparent 42%),
    linear-gradient(145deg, #f0fbf8 0%, #e5f5f8 100%);
}

.feature-svg {
  display: block;
  width: 100%;
  height: auto;
}

.feature-body {
  flex: 1 1 auto;
}

.feature-topic {
  display: block;
  margin-bottom: 0.3rem;
  color: #0b6f5f;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.feature-body h3 {
  margin: 0 0 0.55rem;
  color: #14313f;
  font-size: clamp(1.25rem, 1.7vw, 1.55rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.feature-body p {
  margin: 0;
  color: #5b6b7c;
  font-size: 0.88rem;
  line-height: 1.65;
}

.feature-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 0.95rem;
  border-top: 1px solid #edf2f4;
}

.feature-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: #0b6f5f;
  font-size: 0.88rem;
  font-weight: 700;
}

.feature-cta i {
  transition: transform 0.18s ease;
}

.activity-feature:hover .feature-cta i {
  transform: translateX(4px);
}

.feature-duration {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
}

/* Tarjetas de materia */
.subject-card {
  display: flex;
  flex-direction: column;
  padding: 1.35rem;
  border: 1px solid #e6ebf2;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 26px -22px rgba(15, 23, 42, 0.35);
}

.subject-top {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 0.85rem;
}

.subject-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  border-radius: 13px;
  font-size: 1.4rem;
}

.is-fisica .subject-icon {
  background: #e2f6f2;
  color: #0f8f7a;
}

.is-quimica .subject-icon {
  background: #ecebff;
  color: #5b5bd6;
}

.subject-top h3 {
  margin: 0;
  color: #14313f;
  font-size: 1.12rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.subject-tagline {
  margin: 0.1rem 0 0;
  color: #5b6b7c;
  font-size: 0.74rem;
  font-weight: 600;
}

.subject-desc {
  margin: 0 0 1rem;
  color: #5b6b7c;
  font-size: 0.84rem;
  line-height: 1.62;
}

.course-pills {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}

.course-pills li {
  display: flex;
  min-width: 0;
}

.course-pill {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: space-between;
  gap: 0.34rem;
  min-width: 0;
  padding: 0.26rem 0.5rem 0.26rem 0.58rem;
  border: 1px solid #a7dfd4;
  border-radius: 7px;
  background: #e6f7f3;
  color: #0c7a68;
  font-size: 0.69rem;
  font-weight: 700;
  line-height: 1.25;
  text-decoration: none;
  white-space: nowrap;
  transition: transform 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
}

.course-pill span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 0.22rem;
  border-radius: 999px;
  background: rgba(12, 122, 104, 0.13);
  font-size: 0.59rem;
  font-weight: 800;
}

.course-pill:hover {
  border-color: #68c6b4;
  background: #d9f3ed;
  color: #0a6658;
  transform: translateY(-1px);
}

.course-pill:focus-visible {
  outline: 2px solid rgba(26, 179, 148, 0.5);
  outline-offset: 2px;
}

.is-quimica .course-pill {
  border-color: #c7c4f7;
  background: #eeedff;
  color: #5552c9;
}

.is-quimica .course-pill span {
  background: rgba(85, 82, 201, 0.13);
}

.is-quimica .course-pill:hover {
  border-color: #a7a3ee;
  background: #e4e2ff;
  color: #4643b5;
}

.subject-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.75rem;
  margin-top: auto;
  padding-top: 0.85rem;
  border-top: 1px solid #eef2f6;
}

.subject-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  font-weight: 700;
}

.subject-status.is-ready {
  color: #0c7a68;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #1ab394;
  box-shadow: 0 0 0 3px rgba(26, 179, 148, 0.16);
}

.subject-link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: #0b6f5f;
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none;
}

.subject-link:hover {
  color: #084f44;
}

.subject-link:focus-visible {
  outline: 2px solid rgba(26, 179, 148, 0.5);
  outline-offset: 2px;
  border-radius: 4px;
}

/* Pasos */
.steps-card {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  height: 100%;
  padding: 1.1rem 1.25rem;
  border: 1px dashed #cfdde8;
  border-radius: 16px;
  background: #f8fbfc;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}

.step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  border-radius: 9px;
  background: #14313f;
  color: #99f6e4;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.step-item strong {
  display: block;
  margin-bottom: 0.15rem;
  color: #1e3344;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.35;
}

.step-item p {
  margin: 0;
  color: #5b6b7c;
  font-size: 0.74rem;
  line-height: 1.5;
}

.home-footnote {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 0.25rem 0 0;
  color: #5b6b7c;
  font-size: 0.76rem;
  text-align: center;
}

.home-footnote i {
  color: #1ab394;
}

@media (max-width: 1199.98px) {
  .hero-panel {
    padding: 2.4rem 2rem;
  }
}

@media (max-width: 991.98px) {
  .hero-panel {
    grid-template-columns: 1fr;
    padding: 2.4rem 2rem 1.8rem;
  }

  .hero-visual {
    width: min(100%, 500px);
    margin: 0.25rem auto -0.5rem;
  }
}

@media (max-width: 767.98px) {
  .home-view {
    gap: 1.6rem;
  }

  .hero-panel {
    padding: 1.85rem 1.35rem 1.2rem;
    border-radius: 18px;
  }

  .hero-copy h1 {
    font-size: clamp(1.9rem, 8vw, 2.4rem);
  }

  .hero-text {
    font-size: 0.93rem;
    margin-bottom: 1.35rem;
  }

  .floating-chip {
    display: none;
  }

  .floating-formula {
    top: -0.2rem;
  }

  .steps-card {
    grid-template-columns: 1fr;
    gap: 0.9rem;
  }
}

@media (max-width: 400px) {
  .hero-points {
    gap: 0.3rem 0.7rem;
  }

  .floating-formula {
    font-size: 0.7rem;
    padding: 0.45rem 0.6rem;
  }
}
</style>
