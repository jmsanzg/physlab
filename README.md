# PhysLab

Plataforma web **puramente frontend** de Física y Química para estudiantes de ESO. Convierte los ejercicios de siempre en **laboratorios interactivos**: se mueven los datos, se ve el resultado en directo y se aprende de dónde sale cada fórmula paso a paso.

Hecha con **Vue 3**, **Vite**, **Bootstrap 5** y **three.js**, con un layout inspirado en la plantilla de administración [Inspinia Bootstrap](https://webapplayers.com/inspinia/bootstrap/) (menú lateral oscuro, barra superior, tarjetas, tipografía Open Sans y paleta teal).

## Puesta en marcha

```bash
npm install
npm run dev      # servidor de desarrollo en http://127.0.0.1:5173
npm run build    # build de producción en dist/
npm run preview  # sirve la build
npm test         # tests de física, catálogo y valores de los laboratorios
npm run deploy   # construye y publica dist/ en la rama gh-pages
```

## Publicar en GitHub Pages

```bash
npm run deploy
```

El script construye el proyecto y publica `dist/` en la rama `gh-pages` mediante [`gh-pages`](https://github.com/tschaub/gh-pages), añadiendo `.nojekyll`. La primera vez que se publica hay que activar en GitHub **Settings → Pages → Build and deployment → Deploy from a branch**, rama `gh-pages` y carpeta `/ (root)`.

La build usa `base: './'` y rutas con hash (`#/…`), así que funciona tanto en `https://<usuario>.github.io/physlab/` como en un dominio propio o en la raíz de un sitio de usuario, sin configurar rewrites.

## Qué incluye

- **Menú lateral** dividido en **Física** y **Química**, y dentro de cada materia por cursos (**1º a 4º ESO**). Cada curso tiene **4 actividades**: 32 en total.
- **Inicio** con acceso a la actividad destacada, tarjetas de materia con acceso directo a cada curso y resumen del catálogo.
- **Simulación 3D · 1º ESO Física · Caída desde un edificio** (`#/fisica/1-eso/caida-desde-un-edificio`):
  - Escena 3D con three.js: edificio, azotea, pelota, trayectoria, regla de altura y sombras.
  - Controles para la altura del edificio (`h₀`, 10–80 m), la velocidad inicial (`v₀`, −15 a 15 m/s) y el tiempo (`t`), además de reproducción y atajos para soltar, lanzar hacia arriba o hacia abajo.
  - Resultado en vivo: altura, velocidad, altura máxima, tiempo de vuelo y estado del movimiento.
  - Fórmula `h(t) = h₀ + v₀·t − ½·g·t²` sustituida con los números actuales y leyenda de cada variable.
- **31 laboratorios de fórmulas** de Física y Química (3 en 1º ESO Física + 4 en cada uno de los demás cursos). Todos funcionan igual que la simulación: se juega con los datos y se ve la fórmula trabajar en directo.
  - **Escena visual reactiva** para cada familia de fórmulas: carretera, fuerzas, energía, calor, densidad, disoluciones, átomo, moles/reacciones y circuito.
  - **Controles deslizantes** con los datos del problema original como valores de partida.
  - **Resultado en directo** con la magnitud principal, magnitudes secundarias y los valores actuales de los datos.
  - **Fórmula general** y bloque **«¿De dónde viene esta fórmula?»** con su justificación.
  - **Sustitución paso a paso** que se actualiza al mover los controles y una idea clave para interpretar el resultado.
  - Navegación por las actividades del curso y al siguiente laboratorio, y enlace a la fuente educativa en la que se inspira el tipo de problema.

### Catálogo por curso

| Curso | Física | Química |
| --- | --- | --- |
| **1º ESO** | Simulación *Caída desde un edificio* · Velocidad media de una ciclista · Densidad de un lingote · Dos fuerzas en la misma dirección | Masa a partir de la densidad · Densidad de una sustancia · De litros a centímetros cúbicos · Porcentaje de sal en una mezcla |
| **2º ESO** | Energía cinética de una pelota · Energía potencial de un libro · Calor para calentar agua · De grados Celsius a kelvin | Concentración en g/L · Masa de soluto en una disolución · Porcentaje en masa de azúcar · Diluir una disolución |
| **3º ESO** | Distancia recorrida por un autobús (MRU) · Aceleración al frenar (MRUA) · Fuerza neta y aceleración · Ley de Ohm | Neutrones en el núcleo · Moles en 100 g de agua · Molaridad de una disolución de NaOH · Estequiometría del aluminio |
| **4º ESO** | Encuentro de dos ciclistas · Frenado de un avión en la pista · Fuerza con rozamiento · Altura máxima de un balón | Porcentaje en masa de NaOH · Molaridad de una disolución de NaCl · Concentración en g/L con densidad · CaCO₃ y HCl |

### Fuentes consultadas

Los tipos de problema se han seleccionado a partir de colecciones, exámenes y materiales de ESO publicados en internet; los laboratorios están adaptados y las explicaciones y fórmulas, redactadas y comprobadas para PhysLab. Cada laboratorio enlaza su fuente concreta al final de la tarjeta de fórmula. Fuentes principales:

- [Solucionario.es · Física y Química 2º ESO](https://solucionario.es/ejercicios-resueltos-fisica-quimica-2-eso) y [3º ESO](https://solucionario.es/ejercicios-resueltos-fisica-quimica-3-eso/)
- [Profesor10demates](https://www.profesor10demates.com/): densidad y disoluciones de 2º ESO, Física y Química de 3º ESO y examen de 4º ESO
- [Proyecto Descartes · La materia (1º ESO)](https://proyectodescartes.org/EDAD/materiales_didacticos/EDAD_1eso_la_materia-JS/pdf/quincena1.pdf)
- [Universitat de València · Ejercicios de disoluciones](https://www.uv.es/jbosch/PDF/Disoluciones.pdf)
- [IES Ruiz Gijón · Cinemática 4º ESO](https://fisicayquimica.iesruizgijon.es/fisyqui4eso/Ejercicios%20Cinem%E1tica%2012-13.pdf)
- [Selectividad Intergranada · Disoluciones 4º ESO](https://selectividad.intergranada.com/ESO/fq4/Disoluciones.pdf) y [examen de molaridad 3º ESO](https://selectividad.intergranada.com/ESO/fq3/Ex-17/Ex_7.pdf)
- [IES Monelos · Moles (3º ESO)](https://www.edu.xunta.gal/centros/iesmonelos/system/files/Moles.pdf)
- [Estequiometría 3º ESO (Xunta de Galicia)](https://centros.edu.xunta.gal/espazoAbalar/aulavirtual/pluginfile.php/4548/mod_resource/content/1/PROBLEMAS%20DE%20ESTEQUIOMETR%c3%8dA%203%20ESO%20resuelto.pdf)
- [IES Julián Marías · Estequiometría 4º ESO](https://chemamartin.wordpress.com/wp-content/uploads/2019/02/problemas-de-estequiometria-resueltos_separados-enun_sol.pdf)
- [Ejercicios resueltos FyQ 2º-4º ESO (F. J. Collados)](https://primariayeso.com/pluginfile.php/9025/mod_folder/content/0/EJERCICIOS-RESUELTOS-FISICA-Y-QUIMICA-2-3-4-ESO-FRANCISCO-JUAN-COLLADOS.pdf)
- [FyQ 2º ESO · Calor y temperatura](https://villadealcorcon.com/wp-content/uploads/2020/04/f-y-q-2-eso-27-abril.pdf)

## Criterio físico de la simulación 3D

- Lanzamiento vertical desde una azotea de altura `h₀`; el suelo está en `h = 0`.
- Gravedad `g = 9,8 m/s²`, por lo que `½·g = 4,9`.
- Sentido positivo hacia arriba: `v₀ > 0` lanza hacia arriba, `v₀ < 0` hacia abajo y `v₀ = 0` suelta el objeto.
- El tiempo se limita al tiempo de vuelo; la altura nunca baja de 0.

## Estructura

```text
src/
  App.vue                    estructura general (sidebar + topbar + contenido)
  router.js                  rutas con historial hash y metadatos de cada laboratorio
  data/labs.js               catálogo de 31 laboratorios: controles, cálculo, fórmula,
                             origen, pasos, ideas clave y fuente
  data/courses.js            actividades de cada curso (simulador + laboratorios)
  lib/physics.js             fórmulas de la simulación 3D (sin dependencias)
  lib/format.js              formato numérico en español
  components/
    AppSidebar.vue           menú Física / Química por cursos (acordeón)
    AppTopbar.vue            barra superior y migas de pan
    HeightScene.vue          escena 3D con three.js
    SubjectIcon.vue          iconos de Física y Química
    labs/
      RoadVisual.vue         movimiento: ciclista, autobús, coche, encuentro, avión
      ForcesVisual.vue       suma de fuerzas, fuerza neta y rozamiento
      EnergyVisual.vue       energía cinética, potencial y altura máxima
      ThermalVisual.vue      calor y escalas Celsius/kelvin
      DensityVisual.vue      densidad, masa y volumen
      SolutionVisual.vue     mezclas, concentración, dilución y molaridad
      LabBeaker.vue          vaso de precipitados reutilizable con partículas
      AtomVisual.vue         átomo, protones, neutrones y electrones
      ParticlesVisual.vue    moles y estequiometría
      CircuitVisual.vue      ley de Ohm con cargas en movimiento
  views/
    HomeView.vue             portada
    FallingBodyView.vue      simulación 3D de caída desde un edificio
    LabView.vue              laboratorio interactivo de fórmulas
  assets/main.css            tema, layout y estilos globales
  **/*.test.js               tests con node:test
```

## Notas

- No hay backend ni cuentas: todo se calcula y se dibuja en el navegador; el progreso no se guarda entre sesiones.
- El enrutado usa `createWebHashHistory` para que las rutas funcionen al servir `dist/` sin configurar rewrites.
- Cada laboratorio define sus controles con sus mínimos, máximos y pasos; algunos se ajustan solos para que los datos sigan teniendo sentido (por ejemplo, `V₂ ≥ V₁` al diluir, `T₂ > T₁` al calentar o `A ≥ Z` en el átomo).
- three.js se carga de forma diferida solo al entrar en la simulación 3D; los laboratorios van en un chunk aparte.
- La tipografía Open Sans se pide a Google Fonts; si no está disponible se usa la fuente del sistema.
- No se ha copiado el paquete comercial de Inspinia: se ha recreado su disposición y estética con Bootstrap y CSS propios.
