import { COURSE_IDS, COURSE_LABELS, SUBJECT_INFO, labsFor } from './labs.js'

export const featuredActivity = {
  subject: 'Física',
  course: '1º ESO',
  topic: 'Lanzamiento vertical',
  title: '¿A qué altura está el objeto?',
  menuTitle: 'Caída desde un edificio',
  route: '/fisica/1-eso/caida-desde-un-edificio',
  icon: 'bi-buildings',
  duration: '5 min',
  description:
    'Lanza una pelota desde la azotea, cambia la altura, la velocidad y el tiempo, y descubre dónde está en cada instante.',
}

const simulatorActivity = {
  id: 'caida-desde-un-edificio',
  title: featuredActivity.menuTitle,
  menuTitle: featuredActivity.menuTitle,
  route: featuredActivity.route,
  icon: featuredActivity.icon,
  kind: 'simulator',
}

function buildActivities(subjectId, courseId) {
  const courseLabs = labsFor(subjectId, courseId).map((lab) => ({
    id: lab.id,
    title: lab.title,
    menuTitle: lab.menuTitle || lab.title,
    route: `/${subjectId}/${courseId}/${lab.id}`,
    icon: lab.icon,
    kind: 'lab',
  }))

  if (subjectId === 'fisica' && courseId === '1-eso') {
    return [simulatorActivity, ...courseLabs]
  }
  return courseLabs
}

function buildCourse(subjectId, courseId) {
  return {
    id: courseId,
    label: COURSE_LABELS[courseId],
    key: `${subjectId}-${courseId}`,
    activities: buildActivities(subjectId, courseId),
  }
}

export const subjects = Object.entries(SUBJECT_INFO).map(([id, info]) => ({
  id,
  ...info,
  courses: COURSE_IDS.map((courseId) => buildCourse(id, courseId)),
}))

export const totalCourses = subjects.reduce((total, subject) => total + subject.courses.length, 0)
export const totalActivities = subjects.reduce(
  (total, subject) => total + subject.courses.reduce((sum, item) => sum + item.activities.length, 0),
  0,
)
