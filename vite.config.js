import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Rutas relativas: la build funciona en GitHub Pages bajo /nombre-del-repo/ o en un dominio propio.
  base: './',
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    // three.js ocupa la mayor parte del chunk de la simulación; se carga solo al abrirla.
    chunkSizeWarningLimit: 650,
  },
})
