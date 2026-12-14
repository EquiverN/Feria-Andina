# Bitácora M9 · Trabajo colaborativo

**Borrador pendiente de validación colectiva.** Registra una simulación preparatoria, las propuestas remotas y tres acuerdos de acción confirmados por el desarrollador. La realización de la retrospectiva, la adopción colectiva y la ejecución de las acciones siguen pendientes.

## Objetivos del módulo

Preparar una retrospectiva del sprint del proyecto integrador, registrar dos o tres acuerdos de acción con seguimiento y proponer acuerdos de trabajo remoto.

## Consigna y criterios de evaluación

La consigna permite elegir entre Empezar · Dejar · Seguir y las 4L para la retrospectiva. El desarrollador indicó Empezar · Dejar · Seguir para esta preparación, pendiente de validación colectiva. Se requieren evidencias verificables, notas anónimas de todos los integrantes y acciones con responsable y fecha de revisión, además de acuerdos de trabajo remoto y una reflexión individual sobre feedback.

La rúbrica confirmada por el desarrollador es:

| Criterio | Puntaje |
| --- | --- |
| Retrospectiva | 25 puntos |
| Acuerdos de acción | 25 puntos |
| Acuerdos de trabajo remoto | 25 puntos |
| Reflexión individual sobre feedback | 25 puntos |
| **Puntaje máximo** | **100 puntos** |

La aprobación requiere **60 puntos o más**. No se asigna una calificación a estos borradores.

Para revisar la preparación documental se usan los siguientes requisitos del encargo:

- Diferenciar los hechos del MVP de M6 de antecedentes y actividades posteriores.
- Permitir incorporar los aportes de todos los integrantes.
- Dejar espacio para dos o tres acciones verificables con seguimiento.
- Incluir organización de tareas, canales, revisión de PRs y definición de terminado.
- Distinguir evidencias, propuestas y validaciones pendientes.

## Auditoría realizada

La auditoría previa fue de lectura. Contrastó referencias locales con GitHub, revisó PRs, Issues, revisiones, Actions y bitácoras, y buscó documentos equivalentes de retrospectiva o acuerdos remotos sin encontrarlos.

La rama base verificada es feature/storytelling-m8, commit `84fa6d0b3dd741a64e6702a06a8e98cce8a5a6a8`. El árbol estaba limpio antes de crear feature/colaboracion-m9 desde esa base.

Según la auditoría, main conserva el trabajo hasta M2 y las plantillas integradas por el PR #4. Los PR #1, #2, #3, #6 y #7 permanecen abiertos. Los módulos 7 y 8 usan PR encadenados. No se encontraron revisiones formales ni conversaciones de revisión en línea en los seis PR consultados; esto no permite inferir si hubo revisiones fuera de GitHub.

## Evidencias utilizadas

- [Bitácora M6](bitacora-m6.md), [PR #3](https://github.com/EquiverN/Feria-Andina/pull/3) y [corrida final](https://github.com/EquiverN/Feria-Andina/actions/runs/47457984963): MVP, decisiones técnicas y 116 pruebas aprobadas, 96 de API y 20 de frontend.
- [Recorrido HTTP de M6](evidencias/m6/recorrido-http.md): verificación funcional y validación visual completa pendiente.
- [Bitácora M5](bitacora-m5.md): antecedente de prueba controlada del pipeline, con corrida roja y restauración posterior.
- [Bitácora M7](bitacora-m7.md), [issue #5](https://github.com/EquiverN/Feria-Andina/issues/5) y [PR #6](https://github.com/EquiverN/Feria-Andina/pull/6): criterios de aceptación, alcance acotado y 24 pruebas locales de frontend.
- [PR #4](https://github.com/EquiverN/Feria-Andina/pull/4): integración de plantillas.
- [Bitácora M8](bitacora-m8.md) y [PR #7](https://github.com/EquiverN/Feria-Andina/pull/7): storytelling, atribución de IA y datos pendientes.
- [Workflow](../.github/workflows/ci.yml): ejecución para PR hacia main.

Los resultados de pruebas corresponden a las ejecuciones históricas documentadas. En esta preparación documental no se ejecutaron nuevas pruebas de aplicación.

## Decisiones técnicas y documentales

Se creó una rama desde M8 para conservar la continuidad del proyecto sin integrar las ramas anteriores. Se prepararon únicamente [la retrospectiva](retro-sprint.md), [la propuesta de acuerdos](acuerdos.md) y esta bitácora.

`docs/bitacora-m9.md` es un documento adicional creado para mantener la continuidad de los módulos anteriores y registrar el proceso de preparación.

Se usaron enlaces relativos para documentos y enlaces de GitHub para evidencias remotas. Se vinculó cada punto de Empezar · Dejar · Seguir con la auditoría, aclarando cuándo la evidencia solo motiva debatir una pauta preventiva. Los contenidos de la simulación no se atribuyen a integrantes específicos.

## Información confirmada, propuestas y simulación

El desarrollador confirmó un equipo compuesto por tres integrantes e indicó el formato Empezar · Dejar · Seguir. Propuso WhatsApp como modalidad y 45 minutos como duración prevista. No se confirmó una fecha ni se registró una retrospectiva realizada.

La simulación incluye:

- **Empezar:** asignar revisores a los PRs, planificar la integración de las ramas y registrar las decisiones técnicas en GitHub.
- **Dejar:** acumular PRs pendientes de integración, dejar validaciones pendientes sin seguimiento y comenzar nuevas tareas sin revisar las pendientes.
- **Seguir:** realizar pruebas automatizadas, documentar los avances en las bitácoras y utilizar herramientas de IA con supervisión humana.

La ausencia de revisiones formales en GitHub, las ramas pendientes de integración, las pruebas documentadas y la validación visual pendiente sustentan los temas de debate. No demuestran opiniones, intervenciones ni conductas individuales.

El desarrollador confirmó estos acuerdos de acción:

| Acción | Responsable | Revisión prevista |
| --- | --- | --- |
| Asignar un revisor a cada PR y realizar la primera revisión dentro de 24 horas hábiles. | Autor y revisor del PR. | Próxima retrospectiva. |
| Crear un issue con el orden de integración de las ramas pendientes. | Responsable de integración. | Próxima Sprint Review. |
| Registrar las validaciones pendientes mediante issues con criterios de aceptación. | Responsable de cada tarea. | Próxima retrospectiva. |

Su confirmación por el desarrollador se distingue de la validación colectiva pendiente. Se registran roles y eventos de revisión, sin nombres ni fechas calendario inventadas. Los criterios propuestos para comprobar el cumplimiento están en [la retrospectiva](retro-sprint.md).

La [propuesta de trabajo remoto](acuerdos.md) incorpora el horario de lunes a viernes de 9:00 a 12:00, hora argentina; WhatsApp para comunicación diaria y llamadas urgentes; GitHub Projects para tareas; Issues y PRs para consultas y decisiones técnicas; revisión inicial en 24 horas hábiles; Daily Scrum de hasta 15 minutos; definición de terminado con requisitos, pruebas, revisión aprobada y documentación; uso de IA con validación humana y revisión de acuerdos en cada retrospectiva. Estas pautas siguen pendientes de adopción colectiva y de definición de sus detalles operativos.

## Participación de ChatGPT, Codex e integrantes humanos

Según confirmó expresamente el desarrollador, ChatGPT colaboró en:

- Analizar el material teórico.
- Interpretar la consigna y la rúbrica.
- Planificar las etapas.
- Elaborar prompts para Codex.
- Revisar la auditoría y los borradores.
- Preparar propuestas para debatir durante la retrospectiva.

Codex realizó la auditoría de lectura, contrastó las evidencias del repositorio y preparó los tres borradores. También incorporó las correcciones solicitadas, vinculó los contenidos de la simulación con las evidencias y verificó los enlaces, la privacidad, el estado de Git y el formato documental.

El desarrollador revisó los borradores y confirmó la estructura, la rama base, la rúbrica, la participación de ChatGPT, la composición del equipo y los tres acuerdos de acción. Proporcionó los contenidos de la simulación y las pautas remotas. Los tres integrantes humanos deberán aportar las notas anónimas, debatir las propuestas, validar colectivamente los acuerdos y confirmar quién asume cada rol y las fechas de revisión. No se registran intervenciones individuales ni feedback recibido.

## Actividades pendientes de validación humana

- Validar la modalidad y duración propuestas, fijar la fecha de la retrospectiva y recoger notas anónimas de los tres integrantes.
- Validar colectivamente los tres acuerdos de acción confirmados por el desarrollador y confirmar responsables concretos, evidencias de cumplimiento y fechas calendario de revisión.
- Ejecutar y verificar las acciones: asignación de revisores y creación de los issues previstos.
- Validar los acuerdos de trabajo remoto y sus detalles operativos, incluido el cómputo de las 24 horas hábiles.
- Contrastar la entrega final con los cuatro criterios de la rúbrica confirmada.

La reflexión individual sobre feedback es un componente de la evaluación y queda fuera del repositorio, según el encargo. Su elaboración y entrega corresponden a cada integrante; no se registra aquí su contenido ni se presume completada.
