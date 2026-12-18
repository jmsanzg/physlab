import test from 'node:test'
import assert from 'node:assert/strict'
import {
  COURSE_IDS,
  COURSE_LABELS,
  SUBJECT_INFO,
  findLab,
  labs,
  labsFor,
} from './labs.js'
import { subjects, totalActivities, totalCourses } from './courses.js'

const SUBJECT_IDS = ['fisica', 'quimica']
const VISUAL_TYPES = ['road', 'forces', 'energy', 'thermal', 'density', 'solution', 'atom', 'particles', 'circuit']

const close = (actual, expected, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} ≉ ${expected}`)

function defaultValues(lab) {
  return Object.fromEntries(lab.inputs.map((input) => [input.key, input.value]))
}

function clampDependents(lab, values) {
  for (const input of lab.inputs) {
    if (input.minFrom) {
      const min = Math.max(input.min ?? 0, values[input.minFrom] + (input.minOffset ?? 0))
      if (values[input.key] < min) values[input.key] = min
    }
  }
}

function scenarioValues(lab, pick) {
  const values = {}
  for (const input of lab.inputs) {
    if (pick === 'min') values[input.key] = input.min
    else if (pick === 'max') values[input.key] = input.max
    else values[input.key] = (input.min + input.max) / 2
  }
  // Los controles dependientes (A ≥ Z, V₂ ≥ V₁, T₂ > T₁) se ajustan en cadena.
  for (let i = 0; i < 3; i++) clampDependents(lab, values)
  return values
}

test('hay 31 laboratorios y 32 actividades: 4 por curso', () => {
  assert.equal(labs.length, 31)
  assert.equal(totalCourses, 8)
  assert.equal(totalActivities, 32)
  for (const subject of subjects) {
    assert.ok(SUBJECT_INFO[subject.id])
    assert.equal(subject.courses.length, 4)
    for (const course of subject.courses) {
      assert.equal(course.activities.length, 4, `${subject.id} ${course.label}`)
      assert.equal(course.activities.filter((activity) => activity.kind === 'lab').length >= 3, true)
    }
  }
})

test('cada curso tiene entre 3 y 4 laboratorios y Física 1º ESO añade el simulador', () => {
  for (const subjectId of SUBJECT_IDS) {
    for (const courseId of COURSE_IDS) {
      const count = labsFor(subjectId, courseId).length
      const expected = subjectId === 'fisica' && courseId === '1-eso' ? 3 : 4
      assert.equal(count, expected, `${subjectId} ${courseId}`)
    }
  }
  const fisica = subjects.find((subject) => subject.id === 'fisica')
  assert.equal(fisica.courses[0].activities[0].kind, 'simulator')
  assert.equal(fisica.courses[0].activities[0].route, '/fisica/1-eso/caida-desde-un-edificio')
})

test('los laboratorios tienen todos los campos y datos válidos', () => {
  const ids = new Set()
  const routes = new Set()

  for (const subject of subjects) {
    for (const course of subject.courses) {
      for (const activity of course.activities) {
        assert.ok(activity.id && activity.title && activity.icon.startsWith('bi-'))
        assert.ok(!routes.has(activity.route), `ruta duplicada: ${activity.route}`)
        routes.add(activity.route)
      }
    }
  }

  for (const lab of labs) {
    assert.match(lab.id, /^[a-z0-9-]+$/, `id inválido: ${lab.id}`)
    assert.ok(!ids.has(lab.id), `id duplicado: ${lab.id}`)
    ids.add(lab.id)

    assert.ok(SUBJECT_IDS.includes(lab.subject), `materia inválida en ${lab.id}`)
    assert.ok(COURSE_IDS.includes(lab.course), `curso inválido en ${lab.id}`)
    assert.ok(COURSE_LABELS[lab.course])
    assert.ok(lab.title && lab.menuTitle && lab.topic && lab.prompt)
    assert.match(lab.prompt, /(Mueve|Cambia|Observa|Sube|Elige|Ajusta|Juega|Modifica|Prueba)/i, `prompt de laboratorio: ${lab.id}`)
    assert.ok(VISUAL_TYPES.includes(lab.visual?.type), `visual inválido: ${lab.id}`)
    assert.ok(lab.visual.mode, `modo visual ausente: ${lab.id}`)

    assert.ok(Array.isArray(lab.inputs) && lab.inputs.length >= 1, `sin controles: ${lab.id}`)
    for (const input of lab.inputs) {
      assert.ok(input.key && input.label && input.symbol, `control incompleto en ${lab.id}`)
      assert.equal(typeof input.unit, 'string', `unidad de control en ${lab.id}`)
      assert.ok(Number.isFinite(input.value) && Number.isFinite(input.min) && Number.isFinite(input.max) && input.step > 0, `rango inválido en ${lab.id}.${input.key}`)
      assert.ok(input.value >= input.min && input.value <= input.max, `valor fuera de rango en ${lab.id}.${input.key}`)
      if (input.minFrom) {
        const source = lab.inputs.find((item) => item.key === input.minFrom)
        assert.ok(source, `minFrom desconocido en ${lab.id}.${input.key}`)
        const min = Math.max(input.min, source.value + (input.minOffset ?? 0))
        assert.ok(input.value >= min, `valor por debajo del mínimo dependiente en ${lab.id}.${input.key}`)
      }
    }

    assert.ok(typeof lab.compute === 'function', `falta compute en ${lab.id}`)
    assert.ok(Array.isArray(lab.outputs) && lab.outputs.length >= 1, `sin salidas en ${lab.id}`)
    assert.equal(lab.outputs.filter((output) => output.main).length, 1, `debe haber una salida principal en ${lab.id}`)
    for (const output of lab.outputs) {
      assert.ok(output.key && output.label && typeof output.unit === 'string', `salida incompleta en ${lab.id}`)
    }

    assert.ok(lab.formula?.title && lab.formula?.expr && lab.formula?.note, `fórmula incompleta en ${lab.id}`)
    assert.ok(lab.origin && lab.origin.length > 60, `origen demasiado corto en ${lab.id}`)
    assert.ok(Array.isArray(lab.steps) && lab.steps.length >= 3, `pasos insuficientes en ${lab.id}`)
    for (const step of lab.steps) {
      assert.ok(step.title && (typeof step.body === 'string' || typeof step.body === 'function'), `paso incompleto en ${lab.id}`)
    }
    assert.ok(lab.insight, `falta idea clave en ${lab.id}`)
    assert.ok(lab.source?.label, `falta fuente en ${lab.id}`)
    assert.match(lab.source.url, /^https:\/\//, `url de fuente inválida en ${lab.id}`)
  }
})

test('todos los laboratorios calculan resultados finitos en sus valores por defecto', () => {
  for (const lab of labs) {
    const values = defaultValues(lab)
    const result = lab.compute(values)
    for (const output of lab.outputs) {
      assert.ok(Number.isFinite(result[output.key]), `${lab.id}: salida no finita ${output.key}`)
    }
    for (const step of lab.steps) {
      const text = typeof step.body === 'function' ? step.body(values, result) : step.body
      assert.ok(typeof text === 'string' && text.length > 0, `${lab.id}: paso vacío`)
      assert.ok(!/NaN|undefined|Infinity/.test(text), `${lab.id}: texto inválido "${text}"`)
    }
    const insight = typeof lab.insight === 'function' ? lab.insight(values, result) : lab.insight
    assert.ok(typeof insight === 'string' && insight.length > 10, `${lab.id}: idea clave inválida`)
  }
})

test('todos los laboratorios siguen siendo finitos en los extremos de sus controles', () => {
  for (const lab of labs) {
    for (const pick of ['min', 'mid', 'max']) {
      const values = scenarioValues(lab, pick)
      const result = lab.compute(values)
      for (const output of lab.outputs) {
        assert.ok(Number.isFinite(result[output.key]), `${lab.id} (${pick}): ${output.key} no finito`)
      }
      for (const step of lab.steps) {
        const text = typeof step.body === 'function' ? step.body(values, result) : step.body
        assert.ok(!/NaN|undefined|Infinity/.test(text), `${lab.id} (${pick}): "${text}"`)
      }
      const insight = typeof lab.insight === 'function' ? lab.insight(values, result) : lab.insight
      assert.ok(!/NaN|undefined|Infinity/.test(insight), `${lab.id} (${pick}): idea clave inválida`)
    }
  }
})

test('los valores por defecto reproducen los problemas originales', () => {
  const resultOf = (id) => {
    const lab = labs.find((item) => item.id === id)
    assert.ok(lab, id)
    return lab.compute(defaultValues(lab))
  }

  close(resultOf('velocidad-media-ciclista').v, 18)
  close(resultOf('densidad-lingote-aluminio').d, 2.7)
  close(resultOf('fuerza-resultante-mesa').fr, 245)
  close(resultOf('energia-cinetica-pelota').ec, 4)
  close(resultOf('energia-potencial-libro').ep, 29.4)
  close(resultOf('calor-calentar-agua').q, 418)
  assert.equal(resultOf('temperatura-kelvin').tk, 308)
  close(resultOf('mru-autobus-distancia').d, 18)
  close(resultOf('aceleracion-al-frenar').a, -4)
  close(resultOf('newton-fuerza-neta').a, 2.4)
  close(resultOf('ohm-intensidad').i, 0.18)
  close(resultOf('encuentro-ciclistas').t, 10)
  close(resultOf('avion-frenado-pista').t, 86.4, 1e-4)
  close(resultOf('fuerza-con-rozamiento').f, 299)
  close(resultOf('altura-maxima-balon').h, 900 / 19.6)
  close(resultOf('masa-a-partir-densidad').masa, 100)
  close(resultOf('densidad-de-una-sustancia').d, 1.75)
  close(resultOf('litros-a-centimetros-cubicos').vcm3, 2500)
  close(resultOf('porcentaje-sal-mezcla').pct, 20)
  close(resultOf('concentracion-g-l-sal').c, 60)
  close(resultOf('masa-soluto-disolucion').m, 10)
  close(resultOf('porcentaje-masa-azucar').pct, 100 / 6, 1e-6)
  close(resultOf('dilucion-con-agua').c2, 20)
  assert.equal(resultOf('neutrones-fosforo').n, 16)
  close(resultOf('moles-agua').n, 100 / 18)
  close(resultOf('molaridad-naoh').c, 1)
  close(resultOf('estequiometria-aluminio').masaProd, (15 / 27) * 0.5 * 102)
  close(resultOf('porcentaje-masa-naoh').pct, 6.25)
  close(resultOf('molaridad-nacl').c, 0.5, 1e-6)
  close(resultOf('concentracion-g-l-densidad').c, 33.4884, 1e-3)
  close(resultOf('estequiometria-caco3').masaProd, 11.1)
})

test('findLab encuentra los laboratorios por materia, curso e id', () => {
  const found = findLab('fisica', '4-eso', 'altura-maxima-balon')
  assert.ok(found)
  assert.equal(found.outputs[0].main, true)
  assert.equal(findLab('fisica', '1-eso', 'altura-maxima-balon'), null)
  assert.equal(findLab('quimica', '3-eso', 'no-existe'), null)
})
