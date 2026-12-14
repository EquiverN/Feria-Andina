# Retrospectiva del sprint · Feria Andina

**Simulación preparatoria pendiente de validación colectiva.** Los contenidos fueron proporcionados por el desarrollador y vinculados con la auditoría. Los acuerdos de acción están confirmados por el desarrollador; su validación colectiva y ejecución siguen pendientes.

## Objetivo y alcance

Revisar cómo se organizó, verificó y documentó el sprint del MVP del Módulo 6, identificar prácticas que conviene conservar y validar las acciones de mejora. Los antecedentes de M5 y las actividades posteriores de M7 y M8 se presentan por separado.

## Preparación

- Equipo compuesto por tres integrantes, según confirmó el desarrollador.
- Formato indicado: Empezar · Dejar · Seguir.
- Modalidad propuesta: WhatsApp.
- Duración prevista: 45 minutos.

La fecha y la realización efectiva de la retrospectiva quedan pendientes. La duración prevista no representa una medición de una reunión realizada.

## Evidencias disponibles

Los estados de PR y revisiones corresponden a la auditoría de lectura previa a este borrador.

| Período | Hecho verificable | Evidencia |
| --- | --- | --- |
| M6 · sprint del MVP | El PR del MVP sigue abierto como borrador e incluye módulos anteriores pendientes de integración. | [PR #3](https://github.com/EquiverN/Feria-Andina/pull/3), [bitácora M6](bitacora-m6.md). |
| M6 · pruebas | La corrida final terminó en verde para API y frontend. Se registraron 96 pruebas de API y 20 de frontend, incluidas 22 integraciones con PostgreSQL dentro de las 96 de API. | [Corrida final](https://github.com/EquiverN/Feria-Andina/actions/runs/47457984963), [bitácora M6](bitacora-m6.md). |
| M6 · verificación funcional | Se documentó un recorrido HTTP de compra, gestión, ventas y aislamiento entre cooperativas. La validación visual completa de escritorio y móvil quedó pendiente. | [Recorrido HTTP](evidencias/m6/recorrido-http.md). |
| M6 · entorno | La bitácora registra un bloqueo de cierre de procesos en Windows y duplicados de una copia que luego fueron retirados. | [Bitácora M6](bitacora-m6.md). |
| Antecedente M5 | Una corrida roja intencional comprobó que el pipeline detectaba un fallo. La expectativa se restauró y la corrida posterior pasó. | [Corrida roja](https://github.com/EquiverN/Feria-Andina/actions/runs/47409854963), [corrida verde](https://github.com/EquiverN/Feria-Andina/actions/runs/47410047256), [bitácora M5](bitacora-m5.md). |
| Posterior M7 | La paginación se delimitó en un issue y un PR con tres archivos. Se documentaron 24 pruebas locales de frontend aprobadas, cuatro nuevas, con API simulada. | [Issue #5](https://github.com/EquiverN/Feria-Andina/issues/5), [PR #6](https://github.com/EquiverN/Feria-Andina/pull/6), [bitácora M7](bitacora-m7.md). |
| Posterior M7 | Las dos plantillas de GitHub se integraron de forma independiente. | [PR #4](https://github.com/EquiverN/Feria-Andina/pull/4). |
| Posterior M8 | El PR agrega solo la bitácora del pitch y distingue evidencias confirmadas de datos pendientes. | [PR #7](https://github.com/EquiverN/Feria-Andina/pull/7), [bitácora M8](bitacora-m8.md). |
| Transversal · revisión e integración | La auditoría no encontró revisiones formales ni conversaciones de revisión en línea en los PR #1, #2, #3, #4, #6 y #7. Los PR funcionales anteriores siguen abiertos. | [PR #1](https://github.com/EquiverN/Feria-Andina/pull/1), [PR #2](https://github.com/EquiverN/Feria-Andina/pull/2) y PR citados arriba. |
| Transversal · automatización | El workflow solo se activa para PR hacia main. La auditoría no encontró ejecuciones para los PR encadenados de M7 y M8. | [Workflow](../.github/workflows/ci.yml). |

## Formato Empezar · Dejar · Seguir

Contenidos de la simulación preparatoria, sin atribución individual. La evidencia justifica debatir cada punto; no acredita que los integrantes lo hayan expresado en una reunión.

| Categoría | Punto para debatir | Vínculo con la evidencia |
| --- | --- | --- |
| Empezar | Asignar revisores a los Pull Requests. | La auditoría no encontró revisiones formales en los seis PR consultados. Esto no demuestra ausencia de revisión fuera de GitHub. |
| Empezar | Planificar la integración de las ramas. | Los PR #1, #2 y #3 siguen abiertos hacia main; los PR #6 y #7 tienen bases encadenadas. |
| Empezar | Registrar las decisiones técnicas en GitHub. | El issue #5 y el PR #6 ofrecen un ejemplo de criterios de aceptación y explicación de cambios. La bitácora M6 conserva decisiones técnicas. |
| Dejar | Acumular PRs pendientes de integración. | Los PR #1, #2, #3, #6 y #7 permanecían abiertos al auditar el repositorio. |
| Dejar | Dejar validaciones pendientes sin seguimiento. | La validación visual completa del MVP quedó pendiente en la evidencia HTTP de M6. Conviene debatir su seguimiento; la auditoría no acredita todas las gestiones fuera del repositorio. |
| Dejar | Comenzar nuevas tareas sin revisar las pendientes. | M7 y M8 continuaron mientras había PRs y validaciones pendientes de M6. Esto motiva una pauta preventiva; no demuestra que se iniciaran tareas sin revisar lo pendiente. |
| Seguir | Realizar pruebas automatizadas. | M6 documenta 116 pruebas aprobadas en CI y M7 registra 24 pruebas locales de frontend. |
| Seguir | Documentar los avances en las bitácoras. | Las bitácoras M6, M7 y M8 conservan decisiones, comprobaciones y pendientes. |
| Seguir | Utilizar herramientas de IA con supervisión humana. | Las bitácoras M7 y M8 distinguen los aportes de IA y las revisiones y autorizaciones del desarrollador. |

Las referencias concretas están en la tabla de evidencias anterior. Estos puntos requieren debate y validación colectiva.

## Notas anónimas de todos los integrantes

Espacio pendiente de aportes. Cada integrante puede agregar las filas necesarias sin identificar personas. Describir situaciones observables y sus efectos, sin atribuir intenciones.

| Categoría | Nota anónima | Evidencia o contexto, si corresponde |
| --- | --- | --- |
| Empezar | Pendiente de aportes. | Pendiente. |
| Dejar | Pendiente de aportes. | Pendiente. |
| Seguir | Pendiente de aportes. | Pendiente. |

La participación de todos los integrantes queda pendiente de validación humana. La ausencia de notas no permite inferir opiniones del equipo.

## Acuerdos de acción

Tres acuerdos de acción confirmados por el desarrollador. La aceptación por el equipo y el cumplimiento de cada acción quedan pendientes. Las evidencias de cumplimiento de la tabla son criterios propuestos para verificar su ejecución.

| Acción | Evidencia de cumplimiento propuesta | Responsable | Hito de revisión | Estado de validación |
| --- | --- | --- | --- | --- |
| Asignar un revisor a cada PR y realizar la primera revisión dentro de 24 horas hábiles. | Revisor asignado y primera revisión registrada en GitHub dentro del plazo acordado. | Autor y revisor del PR. | Próxima retrospectiva; fecha calendario pendiente. | Confirmado por el desarrollador; pendiente de validación colectiva. |
| Crear un issue que establezca el orden de integración de las ramas pendientes. | Issue publicado con el orden de integración y las dependencias entre ramas. | Responsable de integración. | Próxima Sprint Review; fecha calendario pendiente. | Confirmado por el desarrollador; pendiente de validación colectiva. |
| Registrar las validaciones pendientes mediante issues con criterios de aceptación. | Issues que describan las validaciones pendientes y sus criterios de aceptación. | Responsable de cada tarea. | Próxima retrospectiva; fecha calendario pendiente. | Confirmado por el desarrollador; pendiente de validación colectiva. |

## Validación

Pendientes la realización de la retrospectiva, las notas anónimas de los tres integrantes, la validación colectiva de las acciones y la confirmación de quién asumirá cada rol y de las fechas calendario. Este documento no registra reuniones realizadas ni feedback recibido. Crear los issues y asignar revisores son acciones futuras, sin ejecución acreditada aquí.
