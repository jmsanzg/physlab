<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './components/AppSidebar.vue'
import AppTopbar from './components/AppTopbar.vue'

const route = useRoute()
const desktopQuery = window.matchMedia('(min-width: 992px)')
const isDesktop = ref(desktopQuery.matches)
const sidebarOpen = ref(desktopQuery.matches)

function handleBreakpoint(event) {
  isDesktop.value = event.matches
  sidebarOpen.value = event.matches
}

function closeSidebar() {
  if (!isDesktop.value) sidebarOpen.value = false
}

function handleKeydown(event) {
  if (event.key === 'Escape' && !isDesktop.value) sidebarOpen.value = false
}

function syncBodyLock() {
  document.body.classList.toggle('nav-open', sidebarOpen.value && !isDesktop.value)
}

function skipToContent() {
  // Con enrutado por hash no podemos usar un ancla normal: cambiaría la ruta.
  document.getElementById('contenido')?.focus()
}

watch(() => route.fullPath, closeSidebar)
watch([sidebarOpen, isDesktop], syncBodyLock)

onMounted(() => {
  desktopQuery.addEventListener('change', handleBreakpoint)
  window.addEventListener('keydown', handleKeydown)
  syncBodyLock()
})

onBeforeUnmount(() => {
  desktopQuery.removeEventListener('change', handleBreakpoint)
  window.removeEventListener('keydown', handleKeydown)
  document.body.classList.remove('nav-open')
})
</script>

<template>
  <div class="app-shell" :class="{ 'sidebar-is-open': sidebarOpen }">
    <a href="#contenido" class="skip-link" @click.prevent="skipToContent">Saltar al contenido</a>
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" @navigate="closeSidebar" />

    <Transition name="backdrop">
      <button
        v-if="!isDesktop && sidebarOpen"
        type="button"
        class="sidebar-backdrop"
        aria-label="Cerrar menú lateral"
        @click="sidebarOpen = false"
      ></button>
    </Transition>

    <div class="app-main">
      <AppTopbar :sidebar-open="sidebarOpen" @toggle="sidebarOpen = !sidebarOpen" />

      <main id="contenido" class="app-content" tabindex="-1">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>

      <footer class="app-footer">
        <span>PhysLab · Física y Química para ESO</span>
        <span class="footer-note">Aprende experimentando.</span>
      </footer>
    </div>
  </div>
</template>
