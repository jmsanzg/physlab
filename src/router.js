import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import { COURSE_LABELS, SUBJECT_INFO, findLab } from './data/labs.js'

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Inicio', docTitle: 'PhysLab · Física y Química para ESO' },
    },
    {
      path: '/fisica/1-eso/caida-desde-un-edificio',
      name: 'falling-body',
      component: () => import('./views/FallingBodyView.vue'),
      meta: {
        section: 'Física',
        course: '1º ESO',
        courseKey: 'fisica-1-eso',
        title: 'Caída desde un edificio',
        docTitle: 'Caída desde un edificio · PhysLab',
      },
    },
    {
      path: '/:subject/:course/:exercise',
      name: 'lab',
      component: () => import('./views/LabView.vue'),
      meta: { title: 'Ejercicio' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  if (to.name !== 'lab') return
  const { subject, course, exercise } = to.params
  const lab = findLab(subject, course, exercise)
  const subjectInfo = SUBJECT_INFO[subject]
  const courseLabel = COURSE_LABELS[course]

  to.meta.section = subjectInfo?.name || 'Física y Química'
  to.meta.course = courseLabel || ''
  to.meta.courseKey = subjectInfo && courseLabel ? `${subject}-${course}` : null
  to.meta.title = lab?.title || 'Laboratorio no encontrado'
  to.meta.docTitle = lab ? `${lab.title} · PhysLab` : 'Laboratorio no encontrado · PhysLab'
})

router.afterEach((to) => {
  document.title = to.meta.docTitle || 'PhysLab · Física y Química para ESO'
})

export default router
