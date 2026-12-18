<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  sidebarOpen: { type: Boolean, default: false },
})

defineEmits(['toggle'])

const route = useRoute()

const crumbs = computed(() => {
  const list = []
  if (route.meta.section) list.push(route.meta.section)
  if (route.meta.course) list.push(route.meta.course)
  list.push(route.meta.title || 'Inicio')
  return list
})
</script>

<template>
  <header class="app-topbar">
    <div class="topbar-left">
      <button
        type="button"
        class="topbar-toggle"
        :aria-label="props.sidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'"
        :aria-expanded="props.sidebarOpen"
        aria-controls="app-sidebar"
        @click="$emit('toggle')"
      >
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>

      <RouterLink v-show="!props.sidebarOpen" to="/" class="topbar-brand" aria-label="PhysLab, ir al inicio">
        <span class="topbar-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="2.8" fill="currentColor" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2.2" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2.2" transform="rotate(60 16 16)" />
            <ellipse cx="16" cy="16" rx="12.5" ry="5.4" stroke="currentColor" stroke-width="2.2" transform="rotate(120 16 16)" />
          </svg>
        </span>
        <span>PhysLab</span>
      </RouterLink>

      <nav class="topbar-crumbs" aria-label="Migas de pan">
        <template v-for="(crumb, index) in crumbs" :key="`${index}-${crumb}`">
          <i v-if="index > 0" class="bi bi-chevron-right crumb-sep" aria-hidden="true"></i>
          <span class="crumb" :class="{ 'is-current': index === crumbs.length - 1 }" :aria-current="index === crumbs.length - 1 ? 'page' : undefined">
            {{ crumb }}
          </span>
        </template>
      </nav>
    </div>

    <div class="topbar-right">
      <span class="topbar-pill">
        <i class="bi bi-mortarboard-fill" aria-hidden="true"></i>
        Aprende a tu ritmo
      </span>
    </div>
  </header>
</template>
