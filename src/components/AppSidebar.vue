<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { subjects } from '../data/courses.js'
import SubjectIcon from './SubjectIcon.vue'

defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate', 'close'])
const route = useRoute()

const expandedKey = ref('fisica-1-eso')

watch(
  () => route.meta.courseKey,
  (key) => {
    if (key) expandedKey.value = key
  },
)

function toggleCourse(key) {
  expandedKey.value = expandedKey.value === key ? null : key
}
</script>

<template>
  <aside id="app-sidebar" class="app-sidebar" :class="{ 'is-open': open }" aria-label="Menú de cursos">
    <div class="sidebar-brand">
      <RouterLink to="/" class="brand-link" aria-label="PhysLab, ir al inicio" @click="emit('navigate')">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="2.8" fill="currentColor" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2" transform="rotate(60 16 16)" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2" transform="rotate(120 16 16)" />
          </svg>
        </span>
        <span class="brand-copy">
          <span class="brand-name">PhysLab</span>
          <span class="brand-sub">Física y Química</span>
        </span>
      </RouterLink>
      <button type="button" class="sidebar-close" aria-label="Cerrar menú" @click="emit('close')">
        <i class="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </div>

    <div class="sidebar-scroll">
      <nav aria-label="Navegación principal">
        <RouterLink to="/" class="sidebar-home" exact-active-class="is-active" @click="emit('navigate')">
          <i class="bi bi-house-door" aria-hidden="true"></i>
          <span>Inicio</span>
        </RouterLink>

        <section v-for="subject in subjects" :key="subject.id" class="sidebar-section" :class="`is-${subject.id}`">
          <h2 class="sidebar-heading">
            <span class="heading-icon" aria-hidden="true">
              <SubjectIcon :name="subject.id" />
            </span>
            <span class="heading-text">{{ subject.name }}</span>
            <span class="heading-count">{{ subject.courses.length }} cursos</span>
          </h2>

          <ul class="course-list">
            <li v-for="item in subject.courses" :key="item.key">
              <button
                type="button"
                class="course-toggle"
                :class="{ 'is-expanded': expandedKey === item.key }"
                :aria-expanded="expandedKey === item.key"
                :aria-controls="`course-${item.key}`"
                @click="toggleCourse(item.key)"
              >
                <i class="bi bi-chevron-right course-chevron" aria-hidden="true"></i>
                <span>{{ item.label }}</span>
                <span class="course-count">{{ item.activities.length }}</span>
              </button>
              <ul v-show="expandedKey === item.key" :id="`course-${item.key}`" class="activity-list">
                <li v-for="activity in item.activities" :key="activity.id">
                  <RouterLink
                    :to="activity.route"
                    class="activity-link"
                    active-class="is-active"
                    @click="emit('navigate')"
                  >
                    <i :class="activity.icon" aria-hidden="true"></i>
                    <span>{{ activity.menuTitle || activity.title }}</span>
                  </RouterLink>
                </li>
              </ul>
            </li>
          </ul>
        </section>
      </nav>
    </div>

    <div class="sidebar-footer">
      <div class="sidebar-tip">
        <span class="tip-icon" aria-hidden="true"><i class="bi bi-lightbulb"></i></span>
        <div>
          <strong>Aprende haciendo</strong>
          <p>Cambia los datos y comprueba la fórmula.</p>
        </div>
      </div>
    </div>
  </aside>
</template>
