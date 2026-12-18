/**
 * Catálogo de laboratorios de Física y Química de ESO.
 * Cada laboratorio parte de un tipo de problema real de ESO (ver `source.url`)
 * y lo convierte en un entorno interactivo: se mueven los datos, se ve el
 * resultado en directo y se comprueba la fórmula paso a paso.
 */

import { formatDecimal as f } from '../lib/format.js'

export const SUBJECT_INFO = {
  fisica: {
    name: 'Física',
    tagline: 'Movimiento, fuerzas y energía',
    description: 'Descubre cómo se mueven las cosas, por qué caen y qué fuerzas actúan a tu alrededor.',
    topics: ['Movimiento', 'Fuerzas', 'Energía'],
  },
  quimica: {
    name: 'Química',
    tagline: 'Materia, mezclas y reacciones',
    description: 'Explora la materia que nos rodea: mezclas, reacciones y las moléculas que lo forman todo.',
    topics: ['Materia', 'Reacciones', 'Moléculas'],
  },
}

export const COURSE_IDS = ['1-eso', '2-eso', '3-eso', '4-eso']

export const COURSE_LABELS = {
  '1-eso': '1º ESO',
  '2-eso': '2º ESO',
  '3-eso': '3º ESO',
  '4-eso': '4º ESO',
}

const SOURCES = {
  solucionario2:
    'https://solucionario.es/PDF/ejercicios-soluciones-fisica-y-quimica-2-eso.pdf',
  solucionario2Web:
    'https://solucionario.es/ejercicios-resueltos-fisica-quimica-2-eso',
  solucionario3:
    'https://solucionario.es/ejercicios-resueltos-fisica-quimica-3-eso/',
  profesorDensidad:
    'https://www.profesor10demates.com/2023/11/ejercicios-densidad-2-eso-resueltos-pdf-calcular-masa-y-volumen.html',
  collados:
    'https://primariayeso.com/pluginfile.php/9025/mod_folder/content/0/EJERCICIOS-RESUELTOS-FISICA-Y-QUIMICA-2-3-4-ESO-FRANCISCO-JUAN-COLLADOS.pdf',
  calor2:
    'https://villadealcorcon.com/wp-content/uploads/2020/04/f-y-q-2-eso-27-abril.pdf',
  profesor3:
    'https://www.profesor10demates.com/2013/08/fisica-y-quimica-3-eso-ejercicios-y.html',
  profesor4:
    'https://www.profesor10demates.com/2014/08/examen-4-eso-fisica-y-quimica-verano.html',
  ruizGijon:
    'https://fisicayquimica.iesruizgijon.es/fisyqui4eso/Ejercicios%20Cinem%E1tica%2012-13.pdf',
  disoluciones4: 'https://selectividad.intergranada.com/ESO/fq4/Disoluciones.pdf',
  molaridad3: 'https://selectividad.intergranada.com/ESO/fq3/Ex-17/Ex_7.pdf',
  estequiometria3:
    'https://centros.edu.xunta.gal/espazoAbalar/aulavirtual/pluginfile.php/4548/mod_resource/content/1/PROBLEMAS%20DE%20ESTEQUIOMETR%c3%8dA%203%20ESO%20resuelto.pdf',
  estequiometria4:
    'https://chemamartin.wordpress.com/wp-content/uploads/2019/02/problemas-de-estequiometria-resueltos_separados-enun_sol.pdf',
  materia1:
    'https://proyectodescartes.org/EDAD/materiales_didacticos/EDAD_1eso_la_materia-JS/pdf/quincena1.pdf',
  disolucionesUV: 'https://www.uv.es/jbosch/PDF/Disoluciones.pdf',
  moles3: 'https://www.edu.xunta.gal/centros/iesmonelos/system/files/Moles.pdf',
  profesorDisoluciones2:
    'https://www.profesor10demates.com/2016/10/disoluciones-fisica-y-quimica-2-eso.html',
}

const DENSITY_ORIGIN =
  'La densidad compara la masa de un cuerpo con el espacio que ocupa. Si repartes la masa m entre el volumen V, obtienes la masa que corresponde a cada unidad de volumen (1 cm³, 1 L…). Por eso d = m / V.'

const MOLARITY_ORIGIN =
  'Para comparar disoluciones conviene contar partículas, no gramos. Un mol agrupa 6,022·10²³ partículas y su masa es la masa molar M. Primero pasamos la masa a moles con n = m / M; después repartimos esos moles entre los litros de disolución: molaridad = n / V.'

const PERCENT_ORIGIN =
  'En una mezcla, la masa total es la suma de la masa de todas sus partes. El porcentaje en masa compara la masa de un componente con la masa total: se divide la masa de soluto entre la masa total y se multiplica por 100.'

export const labs = [
  // ───────────────────────── FÍSICA · 1º ESO ─────────────────────────
  {
    id: 'velocidad-media-ciclista',
    subject: 'fisica',
    course: '1-eso',
    title: 'Velocidad media de una ciclista',
    menuTitle: 'Velocidad media de una ciclista',
    topic: 'Cinemática',
    icon: 'bi-speedometer2',
    prompt: 'Mueve la distancia y el tiempo y observa cómo cambia la velocidad media de la ciclista.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2 },
    visual: { type: 'road', mode: 'cyclist' },
    inputs: [
      { key: 'd', symbol: 'd', label: 'Distancia', value: 1.5, min: 0.5, max: 10, step: 0.1, unit: 'km' },
      { key: 't', symbol: 't', label: 'Tiempo', value: 5, min: 1, max: 60, step: 1, unit: 'min' },
    ],
    compute(v) {
      const th = v.t / 60
      return { v: v.d / th, vms: (v.d * 1000) / (v.t * 60), th }
    },
    outputs: [
      { key: 'v', label: 'Velocidad media', unit: 'km/h', decimals: 2, main: true },
      { key: 'vms', label: 'En m/s', unit: 'm/s', decimals: 2 },
    ],
    formula: {
      title: 'Velocidad media',
      expr: 'v = d / t',
      note: 'La velocidad media es la distancia recorrida en cada unidad de tiempo.',
    },
    origin:
      'La velocidad mide cuánto cambia la posición por unidad de tiempo. Si recorres una distancia d en un tiempo t, la velocidad media es el cociente d / t. Por eso, si el tiempo se mide en horas y la distancia en kilómetros, el resultado sale en km/h.',
    steps: [
      { title: 'Partimos de la definición', body: 'v = d ÷ t' },
      { title: 'Pasamos el tiempo a horas', body: (v) => `t = ${f(v.t)} min ÷ 60 = ${f(v.t / 60, 3)} h` },
      {
        title: 'Sustituimos los datos',
        body: (v, r) => `v = ${f(v.d, 2)} km ÷ ${f(r.th, 3)} h = ${f(r.v, 2)} km/h`,
      },
      {
        title: 'Comprobamos en m/s',
        body: (v, r) =>
          `${f(r.v, 2)} km/h ÷ 3,6 = ${f(r.vms, 2)} m/s. En ${f(v.t)} min = ${f(v.t * 60)} s recorre ${f(v.d * 1000)} m.`,
      },
    ],
    insight:
      'La velocidad es directamente proporcional a la distancia e inversamente proporcional al tiempo: si duplicas la distancia, la velocidad se duplica; si duplicas el tiempo, se divide entre 2.',
  },
  {
    id: 'densidad-lingote-aluminio',
    subject: 'fisica',
    course: '1-eso',
    title: 'Densidad de un lingote de aluminio',
    menuTitle: 'Densidad de un lingote',
    topic: 'Materia y medida',
    icon: 'bi-box',
    prompt: 'Cambia la masa y el volumen del lingote y observa cómo cambia su densidad.',
    source: { label: 'Profesor10demates · Densidad 2º ESO', url: SOURCES.profesorDensidad },
    visual: {
      type: 'density',
      mode: 'density',
      massUnit: 'g',
      volumeUnit: 'cm³',
      densityUnit: 'g/cm³',
      maxVolume: 500,
      blockColor: '#aebdca',
    },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa', value: 270, min: 50, max: 1000, step: 10, unit: 'g' },
      { key: 'volumen', symbol: 'V', label: 'Volumen', value: 100, min: 20, max: 500, step: 10, unit: 'cm³' },
    ],
    compute(v) {
      return { d: v.masa / v.volumen }
    },
    outputs: [{ key: 'd', label: 'Densidad', unit: 'g/cm³', decimals: 2, main: true }],
    formula: {
      title: 'Densidad',
      expr: 'd = m / V',
      note: 'La densidad dice cuánta masa hay en cada unidad de volumen.',
    },
    origin: DENSITY_ORIGIN,
    steps: [
      { title: 'Escribe la fórmula', body: 'd = m ÷ V' },
      { title: 'Sustituye los datos', body: (v) => `d = ${f(v.masa)} g ÷ ${f(v.volumen)} cm³` },
      { title: 'Calcula y escribe la unidad', body: (v, r) => `d = ${f(r.d, 2)} g/cm³. Cada cm³ de aluminio tiene una masa de ${f(r.d, 2)} g.` },
    ],
    insight:
      'La densidad no depende del tamaño del trozo: si duplicas a la vez la masa y el volumen, la densidad no cambia.',
  },
  {
    id: 'fuerza-resultante-mesa',
    subject: 'fisica',
    course: '1-eso',
    title: 'Dos fuerzas en la misma dirección',
    menuTitle: 'Dos fuerzas en la misma dirección',
    topic: 'Fuerzas',
    icon: 'bi-magnet-fill',
    prompt: 'Cambia las dos fuerzas y observa cómo se combinan cuando empujan en el mismo sentido.',
    source: {
      label: 'Ejercicios resueltos FyQ 2º-4º ESO (IES, F. J. Collados)',
      url: SOURCES.collados,
    },
    visual: { type: 'forces', mode: 'sum' },
    inputs: [
      { key: 'f1', symbol: 'F₁', label: 'Fuerza del primer estudiante', value: 110, min: 0, max: 300, step: 5, unit: 'N' },
      { key: 'f2', symbol: 'F₂', label: 'Fuerza del segundo estudiante', value: 135, min: 0, max: 300, step: 5, unit: 'N' },
    ],
    compute(v) {
      return { fr: v.f1 + v.f2 }
    },
    outputs: [{ key: 'fr', label: 'Fuerza resultante', unit: 'N', decimals: 0, main: true }],
    formula: {
      title: 'Fuerzas en la misma dirección',
      expr: 'F resultante = F₁ + F₂',
      note: 'Si dos fuerzas apuntan en el mismo sentido, sus efectos se suman.',
    },
    origin:
      'Una fuerza es un empuje o un tirón. Cuando dos fuerzas actúan sobre un cuerpo en la misma dirección y sentido, producen juntas el mismo efecto que una sola fuerza igual a su suma. Esa fuerza única se llama resultante.',
    steps: [
      { title: 'Miramos el sentido', body: 'Las dos fuerzas van hacia el mismo lado: se suman.' },
      { title: 'Sumamos sus valores', body: (v) => `F resultante = ${f(v.f1)} N + ${f(v.f2)} N` },
      { title: 'Resultado', body: (v, r) => `F resultante = ${f(r.fr)} N hacia la derecha` },
    ],
    insight: 'Si las dos fuerzas fueran en sentidos opuestos, se restarían en lugar de sumarse.',
  },

  // ───────────────────────── FÍSICA · 2º ESO ─────────────────────────
  {
    id: 'energia-cinetica-pelota',
    subject: 'fisica',
    course: '2-eso',
    title: 'Energía cinética de una pelota',
    menuTitle: 'Energía cinética de una pelota',
    topic: 'Energía',
    icon: 'bi-lightning-charge-fill',
    prompt: 'Cambia la masa y la velocidad de la pelota y mira cómo cambia su energía cinética.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: { type: 'energy', mode: 'kinetic' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de la pelota', value: 0.5, min: 0.1, max: 5, step: 0.1, unit: 'kg' },
      { key: 'velocidad', symbol: 'v', label: 'Velocidad', value: 4, min: 0, max: 20, step: 0.5, unit: 'm/s' },
    ],
    compute(v) {
      return { ec: 0.5 * v.masa * v.velocidad ** 2 }
    },
    outputs: [{ key: 'ec', label: 'Energía cinética', unit: 'J', decimals: 2, main: true }],
    formula: {
      title: 'Energía cinética',
      expr: 'Ec = ½ · m · v²',
      note: 'Es la energía que tiene un cuerpo por estar en movimiento.',
    },
    origin:
      'La energía cinética es el trabajo necesario para acelerar un cuerpo desde el reposo hasta una velocidad v. Como el trabajo es fuerza por distancia y la fuerza acelera la masa, el resultado es ½·m·v². Por eso la velocidad va al cuadrado: al duplicarla, la energía cinética se multiplica por 4.',
    steps: [
      { title: 'Escribe la fórmula', body: 'Ec = ½ · m · v²' },
      { title: 'Elevamos la velocidad al cuadrado', body: (v) => `v² = (${f(v.velocidad, 1)} m/s)² = ${f(v.velocidad ** 2, 2)} m²/s²` },
      { title: 'Sustituimos y calculamos', body: (v, r) => `Ec = ½ · ${f(v.masa, 1)} kg · ${f(v.velocidad ** 2, 2)} = ${f(r.ec, 2)} J` },
    ],
    insight: 'La energía cinética depende del cuadrado de la velocidad: si la velocidad se duplica, la energía se multiplica por 4.',
  },
  {
    id: 'energia-potencial-libro',
    subject: 'fisica',
    course: '2-eso',
    title: 'Energía potencial de un libro',
    menuTitle: 'Energía potencial de un libro',
    topic: 'Energía',
    icon: 'bi-lightning-charge-fill',
    prompt: 'Sube o baja el libro por la estantería y cambia su masa para ver cómo varía su energía potencial.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: { type: 'energy', mode: 'potential' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa del libro', value: 1.5, min: 0.1, max: 5, step: 0.1, unit: 'kg' },
      { key: 'altura', symbol: 'h', label: 'Altura sobre el suelo', value: 2, min: 0.5, max: 10, step: 0.1, unit: 'm' },
    ],
    compute(v) {
      return { ep: v.masa * 9.8 * v.altura }
    },
    outputs: [{ key: 'ep', label: 'Energía potencial', unit: 'J', decimals: 2, main: true }],
    formula: {
      title: 'Energía potencial gravitatoria',
      expr: 'Ep = m · g · h',
      note: 'Es la energía almacenada por estar a una altura h; aquí g = 9,8 m/s².',
    },
    origin:
      'Para levantar un cuerpo de masa m hasta una altura h hay que vencer su peso (m·g) a lo largo de esa altura. El trabajo realizado es fuerza por distancia: m·g·h. Esa energía queda almacenada como energía potencial gravitatoria.',
    steps: [
      { title: 'Escribe la fórmula', body: 'Ep = m · g · h' },
      { title: 'Sustituimos los datos', body: (v) => `Ep = ${f(v.masa, 1)} kg · 9,8 m/s² · ${f(v.altura, 1)} m` },
      { title: 'Resultado', body: (v, r) => `Ep = ${f(r.ep, 2)} J` },
    ],
    insight: 'Si duplicas la altura, la energía potencial se duplica; si duplicas la masa, también.',
  },
  {
    id: 'calor-calentar-agua',
    subject: 'fisica',
    course: '2-eso',
    title: 'Calor para calentar agua',
    menuTitle: 'Calor para calentar agua',
    topic: 'Calor y temperatura',
    icon: 'bi-thermometer-half',
    prompt: 'Cambia la masa de agua y las temperaturas inicial y final, y observa cuánta energía hay que darle.',
    source: { label: 'FyQ 2º ESO · Calor y temperatura', url: SOURCES.calor2 },
    visual: { type: 'thermal', mode: 'heat' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de agua', value: 2, min: 0.5, max: 10, step: 0.5, unit: 'kg' },
      { key: 'ti', symbol: 'T₁', label: 'Temperatura inicial', value: 20, min: 0, max: 60, step: 1, unit: '°C' },
      { key: 'tf', symbol: 'T₂', label: 'Temperatura final', value: 70, min: 10, max: 100, step: 1, unit: '°C', minFrom: 'ti', minOffset: 1 },
    ],
    compute(v) {
      const dt = v.tf - v.ti
      const qj = v.masa * 4180 * dt
      return { dt, qj, q: qj / 1000 }
    },
    outputs: [
      { key: 'q', label: 'Calor necesario', unit: 'kJ', decimals: 2, main: true },
      { key: 'qj', label: 'En julios', unit: 'J', decimals: 0 },
      { key: 'dt', label: 'Salto de temperatura', unit: '°C', decimals: 0 },
    ],
    formula: {
      title: 'Calor sensible',
      expr: 'Q = m · c · ΔT',
      note: 'El calor depende de la masa, del calor específico del agua y del salto de temperatura.',
    },
    origin:
      'El calor específico c es la energía que hay que dar a 1 kg de una sustancia para elevar su temperatura 1 °C. Para el agua, c = 4180 J/(kg·°C). Si hay más masa o el salto térmico ΔT es mayor, hace falta más energía: las tres cantidades se multiplican, Q = m·c·ΔT.',
    steps: [
      {
        title: 'Calculamos el salto de temperatura',
        body: (v, r) => `ΔT = T final − T inicial = ${f(v.tf)} °C − ${f(v.ti)} °C = ${f(r.dt)} °C`,
      },
      { title: 'Fórmula del calor', body: 'Q = m · c · ΔT' },
      {
        title: 'Sustituimos',
        body: (v, r) => `Q = ${f(v.masa, 1)} kg · 4180 J/(kg·°C) · ${f(r.dt)} °C = ${f(r.qj, 0)} J`,
      },
      { title: 'Pasamos a kilojulios', body: (v, r) => `Q = ${f(r.qj, 0)} J ÷ 1000 = ${f(r.q, 2)} kJ` },
    ],
    insight:
      'El doble de masa o el doble de salto de temperatura exigen el doble de energía. El agua necesita mucha energía porque su calor específico es grande.',
  },
  {
    id: 'temperatura-kelvin',
    subject: 'fisica',
    course: '2-eso',
    title: 'De grados Celsius a kelvin',
    menuTitle: 'De grados Celsius a kelvin',
    topic: 'Calor y temperatura',
    icon: 'bi-thermometer',
    prompt: 'Mueve la temperatura en grados Celsius y compara las dos escalas del termómetro.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: { type: 'thermal', mode: 'kelvin' },
    inputs: [
      { key: 'tc', symbol: 't', label: 'Temperatura en grados Celsius', value: 35, min: -273, max: 500, step: 1, unit: '°C' },
    ],
    compute(v) {
      return { tk: v.tc + 273, tc: v.tc }
    },
    outputs: [
      { key: 'tk', label: 'Temperatura en kelvin', unit: 'K', decimals: 0, main: true },
      { key: 'tc', label: 'En grados Celsius', unit: '°C', decimals: 0 },
    ],
    formula: {
      title: 'De Celsius a kelvin',
      expr: 'T(K) = t(°C) + 273',
      note: 'El kelvin es la unidad de temperatura del Sistema Internacional; sus grados tienen el mismo tamaño que los Celsius.',
    },
    origin:
      'La escala Celsius toma como referencia el punto de fusión del agua (0 °C) y el de ebullición (100 °C). La escala kelvin parte del cero absoluto, la temperatura más baja posible: −273,15 °C. Por eso, para pasar de Celsius a kelvin solo hay que sumar 273 (o 273,15 con más precisión): el tamaño de un grado es el mismo.',
    steps: [
      { title: 'Fórmula', body: 'T(K) = t(°C) + 273' },
      { title: 'Sustituimos', body: (v) => `T(K) = (${f(v.tc)}) + 273` },
      { title: 'Resultado', body: (v, r) => `T(K) = ${f(r.tk, 0)} K. El kelvin se escribe sin el símbolo de grado.` },
    ],
    insight: 'Pasar de kelvin a Celsius es restar 273. A −273 °C se llega a 0 K, el cero absoluto: no existen temperaturas kelvin negativas.',
  },

  // ───────────────────────── FÍSICA · 3º ESO ─────────────────────────
  {
    id: 'mru-autobus-distancia',
    subject: 'fisica',
    course: '3-eso',
    title: '¿Cuánto recorre el autobús?',
    menuTitle: 'Distancia recorrida por un autobús',
    topic: 'Cinemática · MRU',
    icon: 'bi-speedometer2',
    prompt: 'Cambia la velocidad y el tiempo que viaja el autobús y mira cuánta distancia recorre.',
    source: { label: 'Profesor10demates · Física y Química 3º ESO', url: SOURCES.profesor3 },
    visual: { type: 'road', mode: 'bus' },
    inputs: [
      { key: 'velocidad', symbol: 'v', label: 'Velocidad del autobús', value: 72, min: 20, max: 120, step: 1, unit: 'km/h' },
      { key: 'tiempo', symbol: 't', label: 'Tiempo de viaje', value: 15, min: 5, max: 120, step: 5, unit: 'min' },
    ],
    compute(v) {
      const th = v.tiempo / 60
      return { d: v.velocidad * th, th }
    },
    outputs: [{ key: 'd', label: 'Distancia recorrida', unit: 'km', decimals: 2, main: true }],
    formula: {
      title: 'Movimiento rectilíneo uniforme (MRU)',
      expr: 'd = v · t',
      note: 'Con velocidad constante, la distancia es velocidad por tiempo.',
    },
    origin:
      'Si un móvil lleva velocidad constante, en cada hora recorre siempre la misma distancia v. En t horas recorrerá v una vez por cada hora: d = v·t. Esta relación solo vale mientras la velocidad no cambie.',
    steps: [
      { title: 'Fórmula del MRU', body: 'd = v · t' },
      { title: 'Pasamos el tiempo a horas', body: (v) => `t = ${f(v.tiempo)} min ÷ 60 = ${f(v.tiempo / 60, 3)} h` },
      {
        title: 'Sustituimos',
        body: (v, r) => `d = ${f(v.velocidad)} km/h · ${f(r.th, 3)} h = ${f(r.d, 2)} km`,
      },
    ],
    insight: 'Si el autobús va al doble de velocidad durante el mismo tiempo, recorre el doble de distancia.',
  },
  {
    id: 'aceleracion-al-frenar',
    subject: 'fisica',
    course: '3-eso',
    title: 'Aceleración al frenar',
    menuTitle: 'Aceleración al frenar',
    topic: 'Cinemática · MRUA',
    icon: 'bi-stopwatch',
    prompt: 'Cambia la velocidad y el tiempo de frenada y observa cuánto cambia la velocidad cada segundo.',
    source: { label: 'Profesor10demates · Física y Química 3º ESO', url: SOURCES.profesor3 },
    visual: { type: 'road', mode: 'braking' },
    inputs: [
      { key: 'vi', symbol: 'v inicial', label: 'Velocidad antes de frenar', value: 20, min: 5, max: 40, step: 1, unit: 'm/s' },
      { key: 't', symbol: 't', label: 'Tiempo de frenada', value: 5, min: 1, max: 15, step: 0.5, unit: 's' },
    ],
    compute(v) {
      return { a: -v.vi / v.t, vf: 0, distancia: (v.vi * v.t) / 2, vi: v.vi }
    },
    outputs: [
      { key: 'a', label: 'Aceleración', unit: 'm/s²', decimals: 2, main: true },
      { key: 'distancia', label: 'Distancia de frenada', unit: 'm', decimals: 1 },
      { key: 'vi', label: 'Velocidad inicial', unit: 'm/s', decimals: 0 },
    ],
    formula: {
      title: 'Aceleración media',
      expr: 'a = (v final − v inicial) / t',
      note: 'La aceleración mide cómo cambia la velocidad cada segundo.',
    },
    origin:
      'La aceleración es el cambio de velocidad dividido entre el tiempo que tarda en producirse. Si un coche pasa de v inicial a v final en t segundos, a = (v final − v inicial)/t. Al frenar, la velocidad final es 0 y el resultado es negativo: la velocidad disminuye.',
    steps: [
      { title: 'Identificamos los datos', body: (v) => `v inicial = ${f(v.vi)} m/s; v final = 0 m/s; t = ${f(v.t, 1)} s` },
      { title: 'Fórmula de la aceleración', body: 'a = (v final − v inicial) ÷ t' },
      { title: 'Sustituimos', body: (v, r) => `a = (0 − ${f(v.vi)}) ÷ ${f(v.t, 1)} = ${f(r.a, 2)} m/s²` },
      {
        title: 'Interpretamos el signo',
        body: (v, r) => `a = ${f(r.a, 2)} m/s²: cada segundo, la velocidad disminuye ${f(Math.abs(r.a), 2)} m/s.`,
      },
    ],
    insight:
      'El signo negativo indica que la velocidad baja. Si el coche frena en la mitad de tiempo, la aceleración (en valor absoluto) es el doble.',
  },
  {
    id: 'newton-fuerza-neta',
    subject: 'fisica',
    course: '3-eso',
    title: 'Fuerza neta y aceleración',
    menuTitle: 'Fuerza neta y aceleración',
    topic: 'Fuerzas · Leyes de Newton',
    icon: 'bi-magnet-fill',
    prompt: 'Cambia la masa y las dos fuerzas opuestas: mira cómo se calcula la fuerza neta y qué aceleración produce.',
    source: { label: 'Profesor10demates · Física y Química 3º ESO', url: SOURCES.profesor3 },
    visual: { type: 'forces', mode: 'net' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa del cuerpo', value: 5, min: 1, max: 20, step: 0.5, unit: 'kg' },
      { key: 'f1', symbol: 'F₁', label: 'Fuerza hacia la derecha', value: 20, min: 0, max: 100, step: 1, unit: 'N' },
      { key: 'f2', symbol: 'F₂', label: 'Fuerza hacia la izquierda', value: 8, min: 0, max: 100, step: 1, unit: 'N' },
    ],
    compute(v) {
      const fneta = v.f1 - v.f2
      return { fneta, a: fneta / v.masa }
    },
    outputs: [
      { key: 'a', label: 'Aceleración', unit: 'm/s²', decimals: 2, main: true },
      { key: 'fneta', label: 'Fuerza neta', unit: 'N', decimals: 1 },
    ],
    formula: {
      title: 'Segunda ley de Newton',
      expr: 'F neta = m · a   →   a = F neta / m',
      note: 'La fuerza neta es la suma de todas las fuerzas; aquí, la diferencia entre las que van a cada lado.',
    },
    origin:
      'La segunda ley de Newton dice que la fuerza neta que actúa sobre un cuerpo es igual a su masa por su aceleración: F = m·a. Si sobre el cuerpo empujan dos fuerzas en sentidos opuestos, primero se restan para obtener la fuerza neta y después se despeja a = F neta / m.',
    steps: [
      { title: 'Calculamos la fuerza neta', body: (v, r) => `F neta = ${f(v.f1)} N − ${f(v.f2)} N = ${f(r.fneta, 1)} N` },
      { title: 'Despejamos la aceleración', body: 'a = F neta ÷ m' },
      { title: 'Sustituimos', body: (v, r) => `a = ${f(r.fneta, 1)} N ÷ ${f(v.masa, 1)} kg = ${f(r.a, 2)} m/s²` },
      {
        title: 'Interpretamos',
        body: (v, r) =>
          Math.abs(r.fneta) < 1e-9
            ? 'Las fuerzas se compensan: la fuerza neta es 0 y el cuerpo no acelera.'
            : `La fuerza neta apunta hacia la ${r.fneta > 0 ? 'derecha' : 'izquierda'}, así que la aceleración también.`,
      },
    ],
    insight:
      'Con la misma fuerza neta, el doble de masa produce la mitad de aceleración. La aceleración siempre apunta en el sentido de la fuerza neta.',
  },
  {
    id: 'ohm-intensidad',
    subject: 'fisica',
    course: '3-eso',
    title: 'Ley de Ohm en una resistencia',
    menuTitle: 'Ley de Ohm',
    topic: 'Electricidad',
    icon: 'bi-lightning-charge',
    prompt: 'Cambia el voltaje de la pila y la resistencia y observa cómo cambia la intensidad de corriente.',
    source: { label: 'Solucionario Física y Química 3º ESO', url: SOURCES.solucionario3 },
    visual: { type: 'circuit', mode: 'ohm' },
    inputs: [
      { key: 'voltaje', symbol: 'V', label: 'Voltaje de la pila', value: 4.5, min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'resistencia', symbol: 'R', label: 'Resistencia', value: 25, min: 5, max: 100, step: 1, unit: 'Ω' },
    ],
    compute(v) {
      return { i: v.voltaje / v.resistencia }
    },
    outputs: [{ key: 'i', label: 'Intensidad de corriente', unit: 'A', decimals: 3, main: true }],
    formula: {
      title: 'Ley de Ohm',
      expr: 'V = I · R   →   I = V / R',
      note: 'El voltaje empuja a los electrones; la resistencia se opone. La intensidad es el cociente entre ambos.',
    },
    origin:
      'La ley de Ohm es experimental: al aplicar más voltaje a una resistencia, la corriente aumenta en la misma proporción; al aumentar la resistencia, disminuye. Esa proporcionalidad se escribe V = I·R. Despejando, I = V/R y R = V/I.',
    steps: [
      { title: 'Fórmula', body: 'V = I · R → I = V ÷ R' },
      { title: 'Sustituimos', body: (v) => `I = ${f(v.voltaje, 1)} V ÷ ${f(v.resistencia)} Ω` },
      { title: 'Resultado', body: (v, r) => `I = ${f(r.i, 3)} A` },
      {
        title: 'Comprobamos',
        body: (v, r) => `${f(r.i, 4)} A · ${f(v.resistencia)} Ω ≈ ${f(r.i * v.resistencia, 1)} V`,
      },
    ],
    insight: 'Si duplicas el voltaje, la intensidad se duplica; si duplicas la resistencia, la intensidad se reduce a la mitad.',
  },

  // ───────────────────────── FÍSICA · 4º ESO ─────────────────────────
  {
    id: 'encuentro-ciclistas',
    subject: 'fisica',
    course: '4-eso',
    title: 'Dos ciclistas que se encuentran',
    menuTitle: 'Encuentro de dos ciclistas',
    topic: 'Cinemática · MRU',
    icon: 'bi-speedometer2',
    prompt: 'Cambia la distancia entre los pueblos y las velocidades: mira dónde y cuándo se encuentran.',
    source: { label: 'IES Ruiz Gijón · Cinemática 4º ESO', url: SOURCES.ruizGijon },
    visual: { type: 'road', mode: 'encounter' },
    inputs: [
      { key: 'distancia', symbol: 'd', label: 'Distancia entre los pueblos', value: 9, min: 2, max: 30, step: 0.5, unit: 'km' },
      { key: 'v1', symbol: 'v₁', label: 'Velocidad del ciclista 1', value: 10, min: 2, max: 20, step: 0.5, unit: 'm/s' },
      { key: 'v2', symbol: 'v₂', label: 'Velocidad del ciclista 2', value: 5, min: 2, max: 20, step: 0.5, unit: 'm/s' },
    ],
    compute(v) {
      const vac = v.v1 + v.v2
      const t = (v.distancia * 1000) / vac / 60
      return { vac, t, tSeg: t * 60, x1: (v.v1 / vac) * v.distancia }
    },
    outputs: [
      { key: 't', label: 'Tiempo hasta el encuentro', unit: 'min', decimals: 2, main: true },
      { key: 'vac', label: 'Velocidad de acercamiento', unit: 'm/s', decimals: 2 },
      { key: 'x1', label: 'Distancia desde el pueblo 1', unit: 'km', decimals: 2 },
    ],
    formula: {
      title: 'Encuentro de dos móviles',
      expr: 't = d / (v₁ + v₂)',
      note: 'Mientras los dos avanzan, la distancia que les separa disminuye a la suma de sus velocidades.',
    },
    origin:
      'Si dos móviles van uno al encuentro del otro, en cada segundo el primero recorre v₁ metros y el segundo v₂; la distancia entre ambos se reduce v₁ + v₂ metros por segundo. Para recorrer la distancia inicial d hacen falta t = d/(v₁ + v₂) segundos. Es la misma fórmula del MRU, pero con la velocidad de acercamiento.',
    steps: [
      { title: 'Pasamos la distancia a metros', body: (v) => `d = ${f(v.distancia, 1)} km = ${f(v.distancia * 1000)} m` },
      {
        title: 'Velocidad de acercamiento',
        body: (v, r) => `v acercamiento = v₁ + v₂ = ${f(v.v1, 1)} + ${f(v.v2, 1)} = ${f(r.vac, 2)} m/s`,
      },
      {
        title: 'Calculamos el tiempo en segundos',
        body: (v, r) => `t = d ÷ v acercamiento = ${f(v.distancia * 1000)} m ÷ ${f(r.vac, 2)} m/s = ${f(r.tSeg, 1)} s`,
      },
      { title: 'Pasamos a minutos', body: (v, r) => `t = ${f(r.tSeg, 1)} s ÷ 60 = ${f(r.t, 2)} min` },
    ],
    insight:
      'Cuanto más rápido pedaleen los dos, menos tiempo tardan en encontrarse. Si uno se parase, el otro tendría que recorrer toda la distancia solo.',
  },
  {
    id: 'avion-frenado-pista',
    subject: 'fisica',
    course: '4-eso',
    title: 'Un avión frena en la pista',
    menuTitle: 'Frenado de un avión',
    topic: 'Cinemática · MRUA',
    icon: 'bi-stopwatch',
    prompt: 'Cambia la velocidad de aterrizaje y la longitud de pista y observa el tiempo y la deceleración.',
    source: { label: 'IES Ruiz Gijón · Cinemática 4º ESO', url: SOURCES.ruizGijon },
    visual: { type: 'road', mode: 'plane' },
    inputs: [
      { key: 'v0', symbol: 'v₀', label: 'Velocidad al tocar tierra', value: 100, min: 40, max: 300, step: 5, unit: 'km/h' },
      { key: 'distancia', symbol: 'd', label: 'Distancia de pista', value: 1200, min: 300, max: 4000, step: 50, unit: 'm' },
    ],
    compute(v) {
      const v0ms = v.v0 / 3.6
      return { v0ms, vm: v0ms / 2, t: (2 * v.distancia) / v0ms, a: -(v0ms ** 2) / (2 * v.distancia) }
    },
    outputs: [
      { key: 't', label: 'Tiempo de frenado', unit: 's', decimals: 1, main: true },
      { key: 'a', label: 'Aceleración', unit: 'm/s²', decimals: 2 },
      { key: 'vm', label: 'Velocidad media', unit: 'm/s', decimals: 1 },
    ],
    formula: {
      title: 'Frenado con aceleración constante',
      expr: 't = 2 · d / v₀   ;   a = −v₀² / (2 · d)',
      note: 'Con aceleración constante, la velocidad media es la media de la inicial y la final.',
    },
    origin:
      'Cuando la aceleración es constante, la velocidad cambia de forma uniforme y la velocidad media coincide con la media de la velocidad inicial y la final: v media = (v₀ + 0)/2 = v₀/2. Como el avión recorre d a esa velocidad media, t = d / (v₀/2) = 2d/v₀. Además, de v final² = v₀² + 2ad se obtiene a = −v₀²/(2d).',
    steps: [
      { title: 'Pasamos la velocidad a m/s', body: (v, r) => `v₀ = ${f(v.v0)} km/h ÷ 3,6 = ${f(r.v0ms, 2)} m/s` },
      { title: 'Velocidad media durante la frenada', body: (v, r) => `v media = (${f(r.v0ms, 2)} + 0) ÷ 2 = ${f(r.vm, 2)} m/s` },
      {
        title: 'Tiempo de frenado',
        body: (v, r) => `t = d ÷ v media = ${f(v.distancia)} m ÷ ${f(r.vm, 2)} m/s = ${f(r.t, 1)} s`,
      },
      {
        title: 'Aceleración',
        body: (v, r) => `a = (0 − v₀) ÷ t = −${f(r.v0ms, 2)} m/s ÷ ${f(r.t, 1)} s = ${f(r.a, 2)} m/s²`,
      },
    ],
    insight:
      'Para una misma pista, cuanto más rápido aterriza el avión, menos tiempo tarda en pararse… pero necesita una deceleración mucho mayor. La distancia de frenado crece con el cuadrado de la velocidad si la deceleración es fija.',
  },
  {
    id: 'fuerza-con-rozamiento',
    subject: 'fisica',
    course: '4-eso',
    title: 'Empujar un cuerpo con rozamiento',
    menuTitle: 'Fuerza con rozamiento',
    topic: 'Dinámica',
    icon: 'bi-magnet-fill',
    prompt: 'Cambia la masa, el movimiento, el tiempo y el rozamiento: descubre cuánta fuerza hay que aplicar.',
    source: { label: 'Profesor10demates · Examen 4º ESO', url: SOURCES.profesor4 },
    visual: { type: 'forces', mode: 'friction' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa del cuerpo', value: 50, min: 10, max: 100, step: 5, unit: 'kg' },
      { key: 'distancia', symbol: 's', label: 'Distancia recorrida', value: 10, min: 2, max: 20, step: 1, unit: 'm' },
      { key: 'tiempo', symbol: 't', label: 'Tiempo empleado', value: 2, min: 1, max: 5, step: 0.5, unit: 's' },
      { key: 'mu', symbol: 'μ', label: 'Coeficiente de rozamiento', value: 0.1, min: 0, max: 0.6, step: 0.05, unit: '' },
    ],
    compute(v) {
      const a = (2 * v.distancia) / (v.tiempo ** 2)
      const fr = v.mu * v.masa * 9.8
      const masaA = v.masa * a
      return { a, fr, masaA, f: masaA + fr }
    },
    outputs: [
      { key: 'f', label: 'Fuerza aplicada', unit: 'N', decimals: 1, main: true },
      { key: 'a', label: 'Aceleración', unit: 'm/s²', decimals: 2 },
      { key: 'fr', label: 'Fuerza de rozamiento', unit: 'N', decimals: 1 },
    ],
    formula: {
      title: 'Segunda ley de Newton con rozamiento',
      expr: 'F − Fᵣ = m · a   ;   Fᵣ = μ · m · g',
      note: 'La fuerza aplicada tiene que vencer el rozamiento y además acelerar la masa.',
    },
    origin:
      'Para mover un cuerpo con rozamiento hay que hacer dos cosas: compensar la fuerza de rozamiento, que vale Fᵣ = μ·N = μ·m·g, y proporcionar la fuerza neta m·a que lo acelera. Por eso F aplicada = m·a + Fᵣ. La aceleración se obtiene del movimiento: si parte del reposo, s = ½·a·t², de donde a = 2s/t².',
    steps: [
      {
        title: 'Aceleración a partir del movimiento',
        body: (v, r) => `s = ½ · a · t² → a = 2s ÷ t² = 2 · ${f(v.distancia)} m ÷ (${f(v.tiempo, 1)} s)² = ${f(r.a, 2)} m/s²`,
      },
      {
        title: 'Fuerza de rozamiento',
        body: (v, r) => `Fᵣ = μ · m · g = ${f(v.mu, 2)} · ${f(v.masa)} kg · 9,8 m/s² = ${f(r.fr, 2)} N`,
      },
      {
        title: 'Segunda ley de Newton',
        body: (v, r) => `F − Fᵣ = m · a → F = ${f(v.masa)} kg · ${f(r.a, 2)} m/s² + ${f(r.fr, 1)} N`,
      },
      { title: 'Resultado', body: (v, r) => `F = ${f(r.masaA, 1)} N + ${f(r.fr, 1)} N = ${f(r.f, 1)} N` },
    ],
    insight:
      'Si el coeficiente de rozamiento fuera 0, la fuerza aplicada sería solo m·a. El rozamiento siempre se opone al movimiento.',
  },
  {
    id: 'altura-maxima-balon',
    subject: 'fisica',
    course: '4-eso',
    title: 'Altura máxima de un balón',
    menuTitle: 'Altura máxima de un balón',
    topic: 'Energía',
    icon: 'bi-lightning-charge-fill',
    prompt: 'Cambia la masa y la velocidad de lanzamiento y observa hasta dónde sube el balón.',
    source: { label: 'Profesor10demates · Examen 4º ESO', url: SOURCES.profesor4 },
    visual: { type: 'energy', mode: 'maxheight' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa del balón', value: 0.8, min: 0.1, max: 3, step: 0.1, unit: 'kg' },
      { key: 'v0', symbol: 'v₀', label: 'Velocidad de lanzamiento', value: 30, min: 5, max: 40, step: 1, unit: 'm/s' },
    ],
    compute(v) {
      const e = 0.5 * v.masa * v.v0 ** 2
      return { e, h: (v.v0 ** 2) / (2 * 9.8) }
    },
    outputs: [
      { key: 'h', label: 'Altura máxima', unit: 'm', decimals: 2, main: true },
      { key: 'e', label: 'Energía cinética inicial', unit: 'J', decimals: 1 },
    ],
    formula: {
      title: 'Conservación de la energía mecánica',
      expr: '½ · m · v₀² = m · g · h   →   h = v₀² / (2 · g)',
      note: 'Si no hay rozamiento, toda la energía cinética inicial se transforma en energía potencial en el punto más alto.',
    },
    origin:
      'Al lanzar el balón hacia arriba, su energía cinética inicial (½·m·v₀²) se va convirtiendo en energía potencial (m·g·h) a medida que sube. En el punto más alto la velocidad es 0, así que toda la energía cinética se ha transformado en potencial. Igualando ambas expresiones y cancelando la masa se obtiene h = v₀²/(2g).',
    steps: [
      {
        title: 'Energía cinética inicial',
        body: (v, r) => `Ec = ½ · m · v₀² = ½ · ${f(v.masa, 1)} kg · (${f(v.v0)} m/s)² = ${f(r.e, 1)} J`,
      },
      { title: 'En el punto más alto', body: 'Toda esa energía es potencial: m · g · h = Ec' },
      {
        title: 'Despejamos la altura',
        body: (v, r) => `h = v₀² ÷ (2 · g) = (${f(v.v0)} m/s)² ÷ (2 · 9,8 m/s²) = ${f(r.h, 2)} m`,
      },
      {
        title: 'Comprobación con energías',
        body: (v, r) => `m · g · h = ${f(v.masa, 1)} kg · 9,8 m/s² · ${f(r.h, 2)} m ≈ ${f(r.e, 1)} J`,
      },
    ],
    insight:
      'La masa no aparece en la fórmula final: dos balones lanzados a la misma velocidad suben a la misma altura aunque uno pese más. La altura depende del cuadrado de la velocidad inicial.',
  },

  // ───────────────────────── QUÍMICA · 1º ESO ─────────────────────────
  {
    id: 'masa-a-partir-densidad',
    subject: 'quimica',
    course: '1-eso',
    title: 'Masa a partir de la densidad',
    menuTitle: 'Masa a partir de la densidad',
    topic: 'Materia y medida',
    icon: 'bi-box',
    prompt: 'Cambia la densidad y el volumen del cuerpo y mira cómo cambia su masa.',
    source: { label: 'Proyecto Descartes · La materia (1º ESO)', url: SOURCES.materia1 },
    visual: {
      type: 'density',
      mode: 'mass',
      massUnit: 'kg',
      volumeUnit: 'L',
      densityUnit: 'kg/L',
      maxVolume: 200,
      blockColor: '#7fc8b8',
    },
    inputs: [
      { key: 'densidad', symbol: 'd', label: 'Densidad', value: 2, min: 0.2, max: 5, step: 0.1, unit: 'kg/L' },
      { key: 'volumen', symbol: 'V', label: 'Volumen', value: 50, min: 5, max: 200, step: 5, unit: 'L' },
    ],
    compute(v) {
      return { masa: v.densidad * v.volumen }
    },
    outputs: [{ key: 'masa', label: 'Masa del cuerpo', unit: 'kg', decimals: 2, main: true }],
    formula: {
      title: 'Masa a partir de la densidad',
      expr: 'd = m / V   →   m = d · V',
      note: 'Si conoces la densidad y el volumen, puedes despejar la masa.',
    },
    origin:
      'La densidad indica cuánta masa hay en cada litro (o cada cm³). Si cada litro tiene d kilogramos, en V litros habrá d·V kilogramos. Por eso, multiplicar densidad por volumen da la masa; es la fórmula de la densidad despejada.',
    steps: [
      { title: 'Partimos de la densidad', body: 'd = m ÷ V' },
      { title: 'Despejamos la masa', body: 'm = d · V' },
      {
        title: 'Sustituimos',
        body: (v, r) => `m = ${f(v.densidad, 1)} kg/L · ${f(v.volumen)} L = ${f(r.masa, 2)} kg`,
      },
      {
        title: 'Comprobamos',
        body: (v, r) => `${f(r.masa, 2)} kg ÷ ${f(v.volumen)} L = ${f(r.masa / v.volumen, 2)} kg/L`,
      },
    ],
    insight: 'Si duplicas el volumen, la masa se duplica. La densidad es la masa que corresponde a cada unidad de volumen.',
  },
  {
    id: 'densidad-de-una-sustancia',
    subject: 'quimica',
    course: '1-eso',
    title: 'Densidad de una sustancia',
    menuTitle: 'Densidad de una sustancia',
    topic: 'Materia y medida',
    icon: 'bi-droplet-fill',
    prompt: 'Cambia la masa y el volumen de la sustancia y observa si su densidad cambia o se mantiene.',
    source: { label: 'Proyecto Descartes · La materia (1º ESO)', url: SOURCES.materia1 },
    visual: {
      type: 'density',
      mode: 'density',
      massUnit: 'kg',
      volumeUnit: 'L',
      densityUnit: 'kg/L',
      maxVolume: 20,
      blockColor: '#e2b57f',
    },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de la sustancia', value: 7, min: 0.5, max: 30, step: 0.5, unit: 'kg' },
      { key: 'volumen', symbol: 'V', label: 'Volumen', value: 4, min: 0.5, max: 20, step: 0.5, unit: 'L' },
    ],
    compute(v) {
      return { d: v.masa / v.volumen }
    },
    outputs: [{ key: 'd', label: 'Densidad', unit: 'kg/L', decimals: 2, main: true }],
    formula: {
      title: 'Densidad',
      expr: 'd = m / V',
      note: 'La densidad dice cuánta masa hay en cada unidad de volumen.',
    },
    origin: DENSITY_ORIGIN,
    steps: [
      { title: 'Escribe la fórmula', body: 'd = m ÷ V' },
      { title: 'Sustituye los datos', body: (v) => `d = ${f(v.masa, 1)} kg ÷ ${f(v.volumen, 1)} L` },
      { title: 'Resultado', body: (v, r) => `d = ${f(r.d, 2)} kg/L. En cada litro de sustancia hay ${f(r.d, 2)} kg.` },
    ],
    insight:
      'Cada litro de esta sustancia tiene siempre la misma masa, aunque cojas más o menos cantidad. Si duplicas masa y volumen a la vez, la densidad no cambia.',
  },
  {
    id: 'litros-a-centimetros-cubicos',
    subject: 'quimica',
    course: '1-eso',
    title: 'De litros a centímetros cúbicos',
    menuTitle: 'De litros a centímetros cúbicos',
    topic: 'Materia y medida',
    icon: 'bi-calculator',
    prompt: 'Cambia los litros de la jarra y observa cuántos centímetros cúbicos ocupan.',
    source: { label: 'Proyecto Descartes · La materia (1º ESO)', url: SOURCES.materia1 },
    visual: {
      type: 'density',
      mode: 'volume',
      volumeUnit: 'L',
      cubicUnit: 'cm³',
      maxVolume: 20,
    },
    inputs: [
      { key: 'volumen', symbol: 'V', label: 'Volumen en litros', value: 2.5, min: 0.1, max: 20, step: 0.1, unit: 'L' },
    ],
    compute(v) {
      return { vcm3: v.volumen * 1000 }
    },
    outputs: [{ key: 'vcm3', label: 'Volumen en centímetros cúbicos', unit: 'cm³', decimals: 0, main: true }],
    formula: {
      title: 'Equivalencia entre unidades de volumen',
      expr: '1 L = 1 dm³ = 1000 cm³',
      note: 'Un litro es lo mismo que un decímetro cúbico, y cada decímetro cúbico tiene 1000 cm³.',
    },
    origin:
      'El litro (L) es una unidad de volumen muy usada en el laboratorio; el centímetro cúbico (cm³) es el volumen de un cubo de 1 cm de lado. Un cubo de 10 cm de lado (1 dm) tiene 10·10·10 = 1000 cm³ y cabe exactamente 1 L. Por eso 1 L = 1000 cm³.',
    steps: [
      { title: 'La equivalencia', body: '1 L = 1 dm³ = 10 cm × 10 cm × 10 cm = 1000 cm³' },
      { title: 'Multiplicamos por 1000', body: (v) => `V = ${f(v.volumen, 1)} L · 1000 cm³/L` },
      { title: 'Resultado', body: (v, r) => `V = ${f(r.vcm3, 0)} cm³` },
    ],
    insight: '1 mL = 1 cm³ y 1 L = 1 dm³. Para pasar de litros a cm³ se multiplica por 1000; al revés, se divide entre 1000.',
  },
  {
    id: 'porcentaje-sal-mezcla',
    subject: 'quimica',
    course: '1-eso',
    title: 'Porcentaje de sal en una mezcla',
    menuTitle: 'Porcentaje de sal en una mezcla',
    topic: 'Mezclas',
    icon: 'bi-flask',
    prompt: 'Cambia los gramos de sal y de arena y observa cómo cambia el porcentaje de sal de la mezcla.',
    source: { label: 'Universitat de València · Mezclas y disoluciones', url: SOURCES.disolucionesUV },
    visual: {
      type: 'solution',
      mode: 'percent',
      soluteLabel: 'Sal',
      soluteUnit: 'g',
      solventLabel: 'Arena',
      solventUnit: 'g',
      soluteColor: '#ff8a54',
      solventColor: '#d8c7a9',
    },
    inputs: [
      { key: 'soluto', symbol: 'm sal', label: 'Masa de sal', value: 20, min: 0, max: 100, step: 1, unit: 'g' },
      { key: 'disolvente', symbol: 'm arena', label: 'Masa de arena', value: 80, min: 10, max: 200, step: 1, unit: 'g' },
    ],
    compute(v) {
      const total = v.soluto + v.disolvente
      return { total, pct: (v.soluto / total) * 100 }
    },
    outputs: [{ key: 'pct', label: 'Porcentaje en masa de sal', unit: '%', decimals: 2, main: true }],
    formula: {
      title: 'Porcentaje en masa',
      expr: '% = (m soluto / m total) · 100',
      note: 'El porcentaje en masa indica los gramos de soluto que hay en cada 100 g de mezcla.',
    },
    origin: PERCENT_ORIGIN,
    steps: [
      { title: 'Masa total de la mezcla', body: (v, r) => `m total = ${f(v.soluto)} g + ${f(v.disolvente)} g = ${f(r.total)} g` },
      { title: 'Dividimos la masa de sal entre la masa total', body: (v, r) => `% = (${f(v.soluto)} g ÷ ${f(r.total)} g) · 100` },
      { title: 'Resultado', body: (v, r) => `% = ${f(r.pct, 2)} % de sal` },
    ],
    insight:
      'Si la mezcla tuviera 50 g de sal y 50 g de arena, el porcentaje de sal sería 50 %. Los porcentajes de todos los componentes suman 100 %.',
  },

  // ───────────────────────── QUÍMICA · 2º ESO ─────────────────────────
  {
    id: 'concentracion-g-l-sal',
    subject: 'quimica',
    course: '2-eso',
    title: 'Concentración de una disolución de sal',
    menuTitle: 'Concentración en g/L',
    topic: 'Disoluciones',
    icon: 'bi-flask-fill',
    prompt: 'Cambia los gramos de sal y el volumen de disolución y mira cómo cambia su concentración.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: {
      type: 'solution',
      mode: 'concentration',
      soluteLabel: 'Sal',
      soluteUnit: 'g',
      volumeUnit: 'mL',
      concentrationUnit: 'g/L',
      soluteColor: '#ff8a54',
    },
    inputs: [
      { key: 'soluto', symbol: 'm', label: 'Masa de sal (soluto)', value: 30, min: 2, max: 150, step: 1, unit: 'g' },
      { key: 'volumen', symbol: 'V', label: 'Volumen de disolución', value: 500, min: 100, max: 2000, step: 50, unit: 'mL' },
    ],
    compute(v) {
      const vL = v.volumen / 1000
      return { c: v.soluto / vL, vL }
    },
    outputs: [{ key: 'c', label: 'Concentración', unit: 'g/L', decimals: 2, main: true }],
    formula: {
      title: 'Concentración en masa',
      expr: 'c = m soluto / V disolución',
      note: 'Indica los gramos de soluto que hay en cada litro de disolución.',
    },
    origin:
      'La concentración en g/L mide cuánta masa de soluto hay repartida en cada litro de disolución. Si en un volumen V (en litros) hay m gramos de soluto, en un litro habrá m/V gramos. Por eso se divide la masa entre el volumen de disolución, no entre el del disolvente.',
    steps: [
      { title: 'Pasamos el volumen a litros', body: (v) => `V = ${f(v.volumen)} mL ÷ 1000 = ${f(v.volumen / 1000, 2)} L` },
      { title: 'Fórmula de la concentración', body: 'c = m soluto ÷ V disolución' },
      {
        title: 'Sustituimos',
        body: (v, r) => `c = ${f(v.soluto)} g ÷ ${f(v.volumen / 1000, 2)} L = ${f(r.c, 2)} g/L`,
      },
    ],
    insight: 'Si añades más soluto manteniendo el volumen, la concentración sube. Si añades agua (aumentas el volumen), baja.',
  },
  {
    id: 'masa-soluto-disolucion',
    subject: 'quimica',
    course: '2-eso',
    title: 'Masa de soluto en una disolución',
    menuTitle: 'Masa de soluto en una disolución',
    topic: 'Disoluciones',
    icon: 'bi-flask-fill',
    prompt: 'Cambia la concentración y el volumen que tomas y observa cuánta masa de soluto contiene la disolución.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: {
      type: 'solution',
      mode: 'soluteMass',
      soluteLabel: 'Sal',
      soluteUnit: 'g',
      volumeUnit: 'mL',
      concentrationUnit: 'g/L',
      soluteColor: '#ff8a54',
    },
    inputs: [
      { key: 'concentracion', symbol: 'c', label: 'Concentración de la disolución', value: 40, min: 5, max: 200, step: 5, unit: 'g/L' },
      { key: 'volumen', symbol: 'V', label: 'Volumen que tomamos', value: 250, min: 50, max: 2000, step: 50, unit: 'mL' },
    ],
    compute(v) {
      const vL = v.volumen / 1000
      return { m: v.concentracion * vL, vL }
    },
    outputs: [{ key: 'm', label: 'Masa de soluto', unit: 'g', decimals: 2, main: true }],
    formula: {
      title: 'Masa de soluto a partir de la concentración',
      expr: 'c = m / V   →   m = c · V',
      note: 'Si cada litro contiene c gramos, en V litros hay c·V gramos.',
    },
    origin:
      'La concentración en g/L nos dice cuántos gramos de soluto hay en cada litro de disolución. Si tomamos un volumen V (en litros), la masa de soluto será la de un litro multiplicada por el número de litros: m = c·V. Es la fórmula de la concentración despejada.',
    steps: [
      { title: 'Pasamos el volumen a litros', body: (v) => `V = ${f(v.volumen)} mL ÷ 1000 = ${f(v.volumen / 1000, 2)} L` },
      { title: 'Despejamos la masa', body: 'm = c · V' },
      {
        title: 'Sustituimos',
        body: (v, r) => `m = ${f(v.concentracion)} g/L · ${f(v.volumen / 1000, 2)} L = ${f(r.m, 2)} g`,
      },
    ],
    insight:
      'La concentración no cambia porque tomes más o menos disolución: si coges el doble de volumen, obtienes el doble de soluto.',
  },
  {
    id: 'porcentaje-masa-azucar',
    subject: 'quimica',
    course: '2-eso',
    title: 'Porcentaje en masa de azúcar',
    menuTitle: 'Porcentaje en masa de azúcar',
    topic: 'Disoluciones',
    icon: 'bi-droplet-fill',
    prompt: 'Cambia los gramos de azúcar y de agua y observa qué porcentaje de la disolución es azúcar.',
    source: { label: 'Profesor10demates · Disoluciones 2º ESO', url: SOURCES.profesorDisoluciones2 },
    visual: {
      type: 'solution',
      mode: 'percent',
      soluteLabel: 'Azúcar',
      soluteUnit: 'g',
      solventLabel: 'Agua',
      solventUnit: 'g',
      soluteColor: '#ffb347',
      solventColor: '#9ed8f0',
    },
    inputs: [
      { key: 'soluto', symbol: 'm azúcar', label: 'Masa de azúcar', value: 20, min: 1, max: 150, step: 1, unit: 'g' },
      { key: 'disolvente', symbol: 'm agua', label: 'Masa de agua', value: 100, min: 20, max: 300, step: 5, unit: 'g' },
    ],
    compute(v) {
      const total = v.soluto + v.disolvente
      return { total, pct: (v.soluto / total) * 100 }
    },
    outputs: [{ key: 'pct', label: 'Porcentaje en masa de azúcar', unit: '%', decimals: 2, main: true }],
    formula: {
      title: 'Porcentaje en masa',
      expr: '% = (m soluto / m disolución) · 100',
      note: 'La masa de la disolución es la suma del soluto y del disolvente.',
    },
    origin: PERCENT_ORIGIN,
    steps: [
      { title: 'Masa de la disolución', body: (v, r) => `m disolución = ${f(v.soluto)} g + ${f(v.disolvente)} g = ${f(r.total)} g` },
      { title: 'Porcentaje en masa', body: (v, r) => `% = (${f(v.soluto)} g ÷ ${f(r.total)} g) · 100` },
      { title: 'Resultado', body: (v, r) => `% = ${f(r.pct, 2)} % en masa de azúcar` },
    ],
    insight: 'Fíjate en que se divide entre la masa de la disolución (azúcar + agua), no solo entre la masa de agua.',
  },
  {
    id: 'dilucion-con-agua',
    subject: 'quimica',
    course: '2-eso',
    title: 'Diluir una disolución con agua',
    menuTitle: 'Diluir una disolución',
    topic: 'Disoluciones',
    icon: 'bi-droplet-fill',
    prompt: 'Cambia la disolución inicial y añade más o menos agua: mira qué pasa con la concentración.',
    source: { label: 'Solucionario Física y Química 2º ESO', url: SOURCES.solucionario2Web },
    visual: {
      type: 'solution',
      mode: 'dilution',
      soluteLabel: 'Sal',
      soluteColor: '#ff8a54',
      volumeUnit: 'mL',
      concentrationUnit: 'g/L',
    },
    inputs: [
      { key: 'c1', symbol: 'c₁', label: 'Concentración inicial', value: 60, min: 10, max: 200, step: 5, unit: 'g/L' },
      { key: 'v1', symbol: 'V₁', label: 'Volumen inicial', value: 500, min: 100, max: 1000, step: 50, unit: 'mL' },
      { key: 'v2', symbol: 'V₂', label: 'Volumen final (con agua)', value: 1500, min: 100, max: 2000, step: 50, unit: 'mL', minFrom: 'v1' },
    ],
    compute(v) {
      const m = v.c1 * (v.v1 / 1000)
      const c2 = m / (v.v2 / 1000)
      return { m, c2, factor: v.v2 / v.v1 }
    },
    outputs: [
      { key: 'c2', label: 'Nueva concentración', unit: 'g/L', decimals: 2, main: true },
      { key: 'm', label: 'Masa de soluto (no cambia)', unit: 'g', decimals: 2 },
      { key: 'factor', label: 'Veces que se multiplica el volumen', unit: '×', decimals: 2 },
    ],
    formula: {
      title: 'Dilución',
      expr: 'c₁ · V₁ = c₂ · V₂   →   c₂ = c₁ · V₁ / V₂',
      note: 'Al añadir agua, la masa de soluto no cambia; se reparte en un volumen mayor.',
    },
    origin:
      'Antes de diluir, la masa de soluto es c₁·V₁. Al añadir agua no entra ni sale soluto, así que esa masa sigue siendo la misma; ahora ocupa un volumen V₂, y la nueva concentración es c₂ = m/V₂. Igualando las dos masas se obtiene c₁·V₁ = c₂·V₂.',
    steps: [
      {
        title: 'Masa de soluto (no cambia)',
        body: (v, r) => `m = c₁ · V₁ = ${f(v.c1)} g/L · ${f(v.v1 / 1000, 2)} L = ${f(r.m, 2)} g`,
      },
      { title: 'Nuevo volumen', body: (v) => `V₂ = ${f(v.v2)} mL = ${f(v.v2 / 1000, 2)} L` },
      {
        title: 'Nueva concentración',
        body: (v, r) => `c₂ = m ÷ V₂ = ${f(r.m, 2)} g ÷ ${f(v.v2 / 1000, 2)} L = ${f(r.c2, 2)} g/L`,
      },
      {
        title: 'Fíjate en el volumen',
        body: (v, r) => `El volumen se multiplica por ${f(r.factor, 2)} y la concentración se divide entre ${f(r.factor, 2)}: ${f(v.c1)} g/L → ${f(r.c2, 2)} g/L.`,
      },
    ],
    insight: 'Al duplicar el volumen con agua, la concentración se reduce a la mitad. La masa de soluto no cambia.',
  },

  // ───────────────────────── QUÍMICA · 3º ESO ─────────────────────────
  {
    id: 'neutrones-fosforo',
    subject: 'quimica',
    course: '3-eso',
    title: 'Neutrones en el núcleo de un átomo',
    menuTitle: 'Neutrones en el núcleo',
    topic: 'Estructura atómica',
    icon: 'bi-diagram-3',
    prompt: 'Cambia el número de protones (Z) y el número másico (A) y cuenta las partículas del átomo.',
    source: { label: 'Solucionario Física y Química 3º ESO', url: SOURCES.solucionario3 },
    visual: { type: 'atom', mode: 'atom' },
    inputs: [
      { key: 'z', symbol: 'Z', label: 'Número atómico (protones)', value: 15, min: 1, max: 20, step: 1, unit: '' },
      { key: 'a', symbol: 'A', label: 'Número másico (protones + neutrones)', value: 31, min: 1, max: 40, step: 1, unit: '', minFrom: 'z' },
    ],
    compute(v) {
      return { n: v.a - v.z, p: v.z, e: v.z }
    },
    outputs: [
      { key: 'n', label: 'Neutrones', unit: 'neutrones', decimals: 0, main: true },
      { key: 'p', label: 'Protones', unit: 'protones', decimals: 0 },
      { key: 'e', label: 'Electrones', unit: 'electrones', decimals: 0 },
    ],
    formula: {
      title: 'Composición del núcleo',
      expr: 'A = Z + N   →   N = A − Z',
      note: 'Z es el número de protones; A, la suma de protones y neutrones.',
    },
    origin:
      'El número atómico Z identifica al elemento y cuenta sus protones. Casi toda la masa del átomo está en el núcleo, formado por protones y neutrones; el número másico A es el total de esas partículas. Por eso los neutrones son las que faltan: N = A − Z. En un átomo neutro hay tantos electrones como protones.',
    steps: [
      { title: 'Datos del átomo', body: (v) => `Z = ${f(v.z)} protones; A = ${f(v.a)} (protones + neutrones)` },
      { title: 'Despejamos los neutrones', body: 'N = A − Z' },
      { title: 'Sustituimos', body: (v, r) => `N = ${f(v.a)} − ${f(v.z)} = ${f(r.n)} neutrones` },
      { title: 'Electrones', body: (v, r) => `Como el átomo es neutro: electrones = protones = ${f(r.e)}.` },
    ],
    insight:
      'Si cambias Z, cambias de elemento. Si cambias A sin cambiar Z, tienes otro isótopo: cambia el número de neutrones.',
  },
  {
    id: 'moles-agua',
    subject: 'quimica',
    course: '3-eso',
    title: 'Moles en 100 g de agua',
    menuTitle: 'Moles en 100 g de agua',
    topic: 'Cantidad de sustancia',
    icon: 'bi-calculator',
    prompt: 'Cambia la masa de agua y observa cuántos moles y cuántas moléculas tienes.',
    source: { label: 'IES Monelos · Moles (3º ESO)', url: SOURCES.moles3 },
    visual: { type: 'particles', mode: 'moles', formula: 'H₂O', molarMass: 18, formulaName: 'agua' },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de agua', value: 100, min: 9, max: 360, step: 1, unit: 'g' },
    ],
    compute(v) {
      const n = v.masa / 18
      return { n, moleculas: n * 6.022 }
    },
    outputs: [
      { key: 'n', label: 'Cantidad de agua', unit: 'mol', decimals: 2, main: true },
      { key: 'moleculas', label: 'Nº de moléculas', unit: '× 10²³', decimals: 2 },
    ],
    formula: {
      title: 'Cantidad de sustancia',
      expr: 'n = m / M',
      note: 'Un mol es la cantidad de sustancia que contiene 6,022·10²³ partículas (número de Avogadro).',
    },
    origin:
      'Los átomos y moléculas son demasiado pequeños para contarlos de uno en uno, así que se cuentan por paquetes: un mol son 6,022·10²³ partículas. La masa de un mol es la masa molar M (para el agua, M = 18 g/mol). Si tienes m gramos de agua, el número de paquetes de 18 g que caben es n = m/M.',
    steps: [
      { title: 'Masa molar del agua', body: 'M(H₂O) = 2 · 1 + 16 = 18 g/mol' },
      { title: 'Fórmula de los moles', body: 'n = m ÷ M' },
      { title: 'Sustituimos', body: (v, r) => `n = ${f(v.masa)} g ÷ 18 g/mol = ${f(r.n, 2)} mol` },
      {
        title: '¿Cuántas moléculas?',
        body: (v, r) => `N = n · 6,022·10²³ = ${f(r.n, 3)} · 6,022·10²³ ≈ ${f(r.moleculas, 2)}·10²³ moléculas`,
      },
    ],
    insight:
      'Un mol siempre tiene el mismo número de partículas, aunque cambie la sustancia. Lo que cambia es la masa de ese mol: 18 g para el agua, 44 g para el CO₂…',
  },
  {
    id: 'molaridad-naoh',
    subject: 'quimica',
    course: '3-eso',
    title: 'Molaridad de una disolución de NaOH',
    menuTitle: 'Molaridad de una disolución',
    topic: 'Disoluciones',
    icon: 'bi-flask-fill',
    prompt: 'Cambia los gramos de NaOH y el volumen de disolución y mira cómo cambia la molaridad.',
    source: { label: 'IES · Examen de disoluciones y molaridad (3º ESO)', url: SOURCES.molaridad3 },
    visual: {
      type: 'solution',
      mode: 'molarity',
      soluteName: 'NaOH',
      molarMass: 40,
      soluteColor: '#ff8a54',
      volumeUnit: 'mL',
      molarUnit: 'mol/L',
    },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de NaOH', value: 20, min: 4, max: 120, step: 1, unit: 'g' },
      { key: 'volumen', symbol: 'V', label: 'Volumen de disolución', value: 500, min: 100, max: 2000, step: 50, unit: 'mL' },
    ],
    compute(v) {
      const n = v.masa / 40
      return { n, c: n / (v.volumen / 1000) }
    },
    outputs: [
      { key: 'c', label: 'Molaridad', unit: 'mol/L', decimals: 2, main: true },
      { key: 'n', label: 'Moles de soluto', unit: 'mol', decimals: 3 },
    ],
    formula: {
      title: 'Molaridad',
      expr: 'Molaridad = n / V   ;   n = m / M',
      note: 'La molaridad indica cuántos moles de soluto hay en cada litro de disolución.',
    },
    origin: MOLARITY_ORIGIN,
    steps: [
      { title: 'Masa molar del NaOH', body: 'M(NaOH) = 23 + 16 + 1 = 40 g/mol' },
      { title: 'Moles de soluto', body: (v, r) => `n = m ÷ M = ${f(v.masa)} g ÷ 40 g/mol = ${f(r.n, 3)} mol` },
      { title: 'Volumen en litros', body: (v) => `V = ${f(v.volumen)} mL ÷ 1000 = ${f(v.volumen / 1000, 2)} L` },
      {
        title: 'Molaridad',
        body: (v, r) => `Molaridad = n ÷ V = ${f(r.n, 3)} mol ÷ ${f(v.volumen / 1000, 2)} L = ${f(r.c, 2)} mol/L`,
      },
    ],
    insight:
      '1 mol/L (1 M) significa que hay 1 mol de soluto en cada litro de disolución. Si duplicas el volumen con la misma cantidad de soluto, la molaridad se reduce a la mitad.',
  },
  {
    id: 'estequiometria-aluminio',
    subject: 'quimica',
    course: '3-eso',
    title: '¿Cuánto óxido de aluminio se forma?',
    menuTitle: 'Estequiometría del aluminio',
    topic: 'Estequiometría',
    icon: 'bi-diagram-3',
    prompt: 'Cambia los gramos de aluminio que reaccionan y sigue el camino de los moles hasta el producto.',
    source: { label: 'Estequiometría 3º ESO · IES (PDF resuelto)', url: SOURCES.estequiometria3 },
    visual: {
      type: 'particles',
      mode: 'stoich',
      equation: '4 Al + 3 O₂ → 2 Al₂O₃',
      reactant: 'Al',
      reactantName: 'aluminio',
      product: 'Al₂O₃',
      productName: 'óxido de aluminio',
      ratioLabel: '× 2/4',
      productColor: '#7fd6c2',
      extraLabel: 'O₂ necesario',
    },
    inputs: [
      { key: 'masa', symbol: 'm Al', label: 'Masa de aluminio', value: 15, min: 5, max: 108, step: 1, unit: 'g' },
    ],
    compute(v) {
      const nreact = v.masa / 27
      const nprod = nreact / 2
      const nO2 = nreact * 0.75
      return { nreact, nprod, masaProd: nprod * 102, nO2, mO2: nO2 * 32 }
    },
    outputs: [
      { key: 'masaProd', label: 'Masa de Al₂O₃', unit: 'g', decimals: 2, main: true },
      { key: 'nprod', label: 'Moles de Al₂O₃', unit: 'mol', decimals: 3 },
      { key: 'mO2', label: 'Masa de O₂ necesaria', unit: 'g', decimals: 2 },
    ],
    formula: {
      title: 'Estequiometría de una reacción',
      expr: '4 Al + 3 O₂ → 2 Al₂O₃',
      note: 'Los coeficientes de la ecuación ajustada indican la proporción en moles entre reactivos y productos.',
    },
    origin:
      'Una ecuación química ajustada conserva los átomos: por eso los coeficientes indican en qué proporción se combinan las sustancias. En 4 Al + 3 O₂ → 2 Al₂O₃, cada 4 moles de Al producen 2 moles de Al₂O₃ (la mitad). Para calcular una masa, primero pasamos los gramos a moles con la masa molar, aplicamos esa proporción y volvemos a gramos con la masa molar del producto.',
    steps: [
      { title: 'Moles de aluminio', body: (v, r) => `M(Al) = 27 g/mol → n(Al) = ${f(v.masa)} g ÷ 27 g/mol = ${f(r.nreact, 3)} mol` },
      {
        title: 'Proporción de la ecuación',
        body: (v, r) => `4 mol Al → 2 mol Al₂O₃ → n(Al₂O₃) = ${f(r.nreact, 3)} · (2/4) = ${f(r.nprod, 3)} mol`,
      },
      {
        title: 'Masa de Al₂O₃',
        body: (v, r) => `M(Al₂O₃) = 2·27 + 3·16 = 102 g/mol → m = ${f(r.nprod, 3)} mol · 102 g/mol = ${f(r.masaProd, 2)} g`,
      },
      {
        title: 'Oxígeno necesario',
        body: (v, r) => `n(O₂) = ${f(r.nreact, 3)} · (3/4) = ${f(r.nO2, 3)} mol → m(O₂) = ${f(r.nO2, 3)} · 32 g/mol = ${f(r.mO2, 2)} g`,
      },
      {
        title: 'Conservación de la masa',
        body: (v, r) => `m(Al) + m(O₂) = ${f(v.masa)} g + ${f(r.mO2, 2)} g = ${f(v.masa + r.mO2, 2)} g ≈ ${f(r.masaProd, 2)} g de Al₂O₃`,
      },
    ],
    insight:
      'La ecuación ajustada es como una receta: si doblas los moles de aluminio, se forman el doble de moles de óxido. La masa total se conserva: lo que pesan los reactivos es lo que pesa el producto.',
  },

  // ───────────────────────── QUÍMICA · 4º ESO ─────────────────────────
  {
    id: 'porcentaje-masa-naoh',
    subject: 'quimica',
    course: '4-eso',
    title: 'Porcentaje en masa de NaOH',
    menuTitle: 'Porcentaje en masa de NaOH',
    topic: 'Disoluciones',
    icon: 'bi-flask',
    prompt: 'Cambia los gramos de NaOH y de agua y observa qué porcentaje de la disolución es soluto.',
    source: { label: 'Selectividad Intergranada · Disoluciones 4º ESO', url: SOURCES.disoluciones4 },
    visual: {
      type: 'solution',
      mode: 'percent',
      soluteLabel: 'NaOH',
      soluteUnit: 'g',
      solventLabel: 'Agua',
      solventUnit: 'g',
      soluteColor: '#ff8a54',
      solventColor: '#9ed8f0',
    },
    inputs: [
      { key: 'soluto', symbol: 'm NaOH', label: 'Masa de NaOH', value: 10, min: 1, max: 100, step: 1, unit: 'g' },
      { key: 'disolvente', symbol: 'm agua', label: 'Masa de agua', value: 150, min: 20, max: 400, step: 5, unit: 'g' },
    ],
    compute(v) {
      const total = v.soluto + v.disolvente
      return { total, pct: (v.soluto / total) * 100 }
    },
    outputs: [{ key: 'pct', label: 'Porcentaje en masa de NaOH', unit: '%', decimals: 2, main: true }],
    formula: {
      title: 'Porcentaje en masa',
      expr: '% = (m soluto / m disolución) · 100',
      note: 'La masa de la disolución es la suma del soluto y del disolvente.',
    },
    origin: PERCENT_ORIGIN,
    steps: [
      { title: 'Masa de la disolución', body: (v, r) => `m disolución = ${f(v.soluto)} g + ${f(v.disolvente)} g = ${f(r.total)} g` },
      { title: 'Porcentaje en masa', body: (v, r) => `% = (${f(v.soluto)} g ÷ ${f(r.total)} g) · 100` },
      { title: 'Resultado', body: (v, r) => `% = ${f(r.pct, 2)} % en masa de NaOH` },
    ],
    insight:
      'El porcentaje en masa no depende de la cantidad de disolución que tomes: es una propiedad intensiva. Si duplicas soluto y disolvente, el porcentaje no cambia.',
  },
  {
    id: 'molaridad-nacl',
    subject: 'quimica',
    course: '4-eso',
    title: 'Molaridad de una disolución de NaCl',
    menuTitle: 'Molaridad de una disolución de NaCl',
    topic: 'Disoluciones',
    icon: 'bi-flask',
    prompt: 'Cambia los gramos de sal y el volumen de disolución y observa cómo cambia la molaridad.',
    source: { label: 'Selectividad Intergranada · Disoluciones 4º ESO', url: SOURCES.disoluciones4 },
    visual: {
      type: 'solution',
      mode: 'molarity',
      soluteName: 'NaCl',
      molarMass: 58.5,
      soluteColor: '#ffb347',
      volumeUnit: 'L',
      molarUnit: 'mol/L',
    },
    inputs: [
      { key: 'masa', symbol: 'm', label: 'Masa de NaCl', value: 175.5, min: 20, max: 600, step: 0.5, unit: 'g' },
      { key: 'volumen', symbol: 'V', label: 'Volumen de disolución', value: 6, min: 0.5, max: 10, step: 0.1, unit: 'L' },
    ],
    compute(v) {
      const n = v.masa / 58.5
      return { n, c: n / v.volumen }
    },
    outputs: [
      { key: 'c', label: 'Molaridad', unit: 'mol/L', decimals: 2, main: true },
      { key: 'n', label: 'Moles de soluto', unit: 'mol', decimals: 2 },
    ],
    formula: {
      title: 'Molaridad',
      expr: 'Molaridad = n / V   ;   n = m / M',
      note: 'La molaridad indica cuántos moles de soluto hay en cada litro de disolución.',
    },
    origin: MOLARITY_ORIGIN,
    steps: [
      { title: 'Masa molar del NaCl', body: 'M(NaCl) = 23 + 35,5 = 58,5 g/mol' },
      { title: 'Moles de soluto', body: (v, r) => `n = m ÷ M = ${f(v.masa, 1)} g ÷ 58,5 g/mol = ${f(r.n, 2)} mol` },
      { title: 'Molaridad', body: (v, r) => `Molaridad = n ÷ V = ${f(r.n, 2)} mol ÷ ${f(v.volumen, 1)} L = ${f(r.c, 2)} mol/L` },
    ],
    insight:
      'Si evaporas la mitad del agua sin perder soluto, el volumen se reduce a la mitad y la molaridad se duplica. Si añades agua, ocurre lo contrario.',
  },
  {
    id: 'concentracion-g-l-densidad',
    subject: 'quimica',
    course: '4-eso',
    title: 'Concentración en g/L usando la densidad',
    menuTitle: 'Concentración en g/L con densidad',
    topic: 'Disoluciones',
    icon: 'bi-droplet-fill',
    prompt: 'Cambia el soluto, el agua y la densidad de la disolución y descubre cómo influye la densidad en la concentración.',
    source: { label: 'Selectividad Intergranada · Disoluciones 4º ESO', url: SOURCES.disoluciones4 },
    visual: {
      type: 'solution',
      mode: 'densityConcentration',
      soluteLabel: 'Soluto',
      soluteUnit: 'g',
      solventLabel: 'Agua',
      solventUnit: 'g',
      densityUnit: 'g/cm³',
      soluteColor: '#ff8a54',
    },
    inputs: [
      { key: 'soluto', symbol: 'm soluto', label: 'Masa de soluto', value: 8, min: 1, max: 80, step: 1, unit: 'g' },
      { key: 'disolvente', symbol: 'm agua', label: 'Masa de agua', value: 250, min: 50, max: 500, step: 10, unit: 'g' },
      { key: 'densidad', symbol: 'd', label: 'Densidad de la disolución', value: 1.08, min: 0.8, max: 2, step: 0.02, unit: 'g/cm³' },
    ],
    compute(v) {
      const total = v.soluto + v.disolvente
      const vcm3 = total / v.densidad
      const vL = vcm3 / 1000
      return { total, vcm3, vL, c: v.soluto / vL }
    },
    outputs: [
      { key: 'c', label: 'Concentración', unit: 'g/L', decimals: 2, main: true },
      { key: 'vL', label: 'Volumen de disolución', unit: 'L', decimals: 4 },
      { key: 'total', label: 'Masa de disolución', unit: 'g', decimals: 0 },
    ],
    formula: {
      title: 'Concentración con densidad',
      expr: 'V = m disolución / d   →   c = m soluto / V',
      note: 'La densidad permite pasar de la masa de disolución a su volumen.',
    },
    origin:
      'Para calcular la concentración en g/L necesitamos el volumen de la disolución y la masa de soluto. Si no nos dan el volumen pero sí la masa total y la densidad, usamos d = m/V para obtener V = m/d. Después aplicamos la definición de concentración: c = m soluto / V.',
    steps: [
      {
        title: 'Masa de la disolución',
        body: (v, r) => `m disolución = ${f(v.soluto)} g + ${f(v.disolvente)} g = ${f(r.total, 0)} g`,
      },
      {
        title: 'Volumen a partir de la densidad',
        body: (v, r) => `V = m ÷ d = ${f(r.total, 0)} g ÷ ${f(v.densidad, 2)} g/cm³ = ${f(r.vcm3, 2)} cm³ = ${f(r.vL, 4)} L`,
      },
      {
        title: 'Concentración',
        body: (v, r) => `c = m soluto ÷ V = ${f(v.soluto)} g ÷ ${f(r.vL, 4)} L = ${f(r.c, 2)} g/L`,
      },
    ],
    insight:
      'La densidad de la disolución no es la del soluto ni la del agua: es la del conjunto. Cuanto más densa es la disolución, menos volumen ocupa la misma masa.',
  },
  {
    id: 'estequiometria-caco3',
    subject: 'quimica',
    course: '4-eso',
    title: 'Carbonato de calcio y ácido clorhídrico',
    menuTitle: 'CaCO₃ y HCl',
    topic: 'Estequiometría',
    icon: 'bi-diagram-3',
    prompt: 'Cambia los gramos de CaCO₃ y sigue la reacción ajustada para calcular cuánto CaCl₂ se forma.',
    source: { label: 'IES Julián Marías · Estequiometría 4º ESO', url: SOURCES.estequiometria4 },
    visual: {
      type: 'particles',
      mode: 'stoich',
      equation: 'CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O',
      reactant: 'CaCO₃',
      reactantName: 'carbonato de calcio',
      product: 'CaCl₂',
      productName: 'cloruro de calcio',
      ratioLabel: '× 1/1',
      productColor: '#8fd6f0',
      extraLabel: 'CO₂ producido',
    },
    inputs: [
      { key: 'masa', symbol: 'm CaCO₃', label: 'Masa de CaCO₃', value: 10, min: 5, max: 100, step: 1, unit: 'g' },
    ],
    compute(v) {
      const nreact = v.masa / 100
      const nprod = nreact
      return { nreact, nprod, masaProd: nprod * 111, nCO2: nprod, mCO2: nprod * 44, mH2O: nprod * 18 }
    },
    outputs: [
      { key: 'masaProd', label: 'Masa de CaCl₂', unit: 'g', decimals: 2, main: true },
      { key: 'nprod', label: 'Moles de CaCl₂', unit: 'mol', decimals: 3 },
      { key: 'mCO2', label: 'Masa de CO₂', unit: 'g', decimals: 2 },
    ],
    formula: {
      title: 'Estequiometría de una reacción',
      expr: 'CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O',
      note: 'Cada mol de CaCO₃ que reacciona produce un mol de CaCl₂.',
    },
    origin:
      'La ecuación ajustada nos da la proporción en moles: 1 mol de CaCO₃ reacciona con 2 mol de HCl y produce 1 mol de CaCl₂, 1 mol de CO₂ y 1 mol de H₂O. Con las masas molares pasamos de gramos a moles, aplicamos la proporción 1:1 y volvemos a gramos. El HCl está en exceso, así que no limita la reacción.',
    steps: [
      {
        title: 'Moles de CaCO₃',
        body: (v, r) => `M(CaCO₃) = 40 + 12 + 3·16 = 100 g/mol → n = ${f(v.masa)} g ÷ 100 g/mol = ${f(r.nreact, 3)} mol`,
      },
      {
        title: 'Proporción 1 : 1',
        body: (v, r) => `1 mol CaCO₃ → 1 mol CaCl₂ → n(CaCl₂) = ${f(r.nprod, 3)} mol`,
      },
      {
        title: 'Masa de CaCl₂',
        body: (v, r) => `M(CaCl₂) = 40 + 2·35,5 = 111 g/mol → m = ${f(r.nprod, 3)} mol · 111 g/mol = ${f(r.masaProd, 2)} g`,
      },
      {
        title: 'Otros productos',
        body: (v, r) => `CO₂: ${f(r.nprod, 3)} mol · 44 g/mol = ${f(r.mCO2, 2)} g; H₂O: ${f(r.nprod, 3)} mol · 18 g/mol = ${f(r.mH2O, 2)} g`,
      },
    ],
    insight:
      'La proporción 1:1 viene de la ecuación ajustada: los coeficientes dicen cuántos moles reaccionan y se forman. Si el HCl no estuviera en exceso, habría que comprobar cuál es el reactivo limitante.',
  },
]

export function labsFor(subjectId, courseId) {
  return labs.filter((lab) => lab.subject === subjectId && lab.course === courseId)
}

export function findLab(subjectId, courseId, labId) {
  return (
    labs.find(
      (lab) => lab.subject === subjectId && lab.course === courseId && lab.id === labId,
    ) || null
  )
}
