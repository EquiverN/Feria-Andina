# Bitácora M11 · Empleabilidad

**Revisión documental: 14 de diciembre de 2026 (Argentina).** Preparación para revisión del desarrollador. Las reflexiones personales y la autoevaluación son provisionales; este documento no acredita una entrega en la plataforma ni una calificación oficial.

## 1. Objetivo del módulo

Documentar las actividades del toolkit de empleabilidad orientado al rol **Game Developer Junior**, contrastar sus evidencias con Feria Andina y preparar su publicación: CV técnico, portfolio, LinkedIn y dos respuestas de entrevista con el formato Situación, Tarea, Acción y Resultado (STAR).

El Módulo 10 se realizó en el repositorio independiente [game-developer-learning-plan](https://github.com/EquiverN/game-developer-learning-plan). Su README fue consultado: contiene un plan de aprendizaje futuro, no resultados ya alcanzados. No se modificó ese repositorio ni los repositorios de videojuegos.

## 2. Actividades realizadas y preparación del repositorio

- Se revisaron el estado de Git, las ramas, el remoto y las instrucciones de `AGENTS.md` antes de escribir.
- El checkout original estaba en `feature/catalogo-m3`, con una modificación previa en `docs/api-pedidos.md` y tres archivos sin seguimiento: `api/pedidos.ts`, `api/post-pedidos.test.mjs` y `api/post-pedidos.ts`. Se conservaron esos cambios en su ubicación original.
- Se obtuvo del remoto la rama `feature/colaboracion-m9`, commit `8a07f6d7717408ed4594c5e1cb91d7ab3ca59752`, y se creó desde ella la rama local `feature/empleabilidad-m11` en un worktree separado. El worktree comenzó limpio. No se trasladaron los cambios pendientes de pedidos a M11.
- Se contrastaron las bitácoras de M6, M7, M8 y M9 y el recorrido HTTP de M6; se revisaron el README publicado del portfolio, el perfil público de GitHub, el README de M10, el issue #5, los PR #3 y #6 y las dos corridas de Actions citadas en las evidencias.
- Se consultaron los metadatos del pitch en Drive y se intentó acceder al perfil de LinkedIn, con los alcances y límites detallados más abajo.
- Se documentaron el CV informado por el estudiante, las tres propuestas de titular, las dos respuestas STAR, las reflexiones pendientes de validación y la rúbrica oficial proporcionada por el estudiante.
- Se creó exclusivamente `docs/bitacora-m11.md`. No se modificaron el código de la aplicación ni el portfolio publicado. No se incorporó el PDF del CV.

El futuro PR deberá usar `feature/empleabilidad-m11` como origen y **`feature/colaboracion-m9` como destino**, e incluir únicamente esta bitácora. No se realizaron commits, push, creación de PR ni merge a `main` en esta preparación.

## 3. CV técnico

Según lo informado por el estudiante, se creó con ChatGPT un CV profesional **en PDF, de una página y una columna**, orientado a Game Developer Junior. Incluye Feria Andina como primer proyecto, Rumbo a la Luna, Furia de Acero, formación universitaria, certificaciones y enlaces profesionales.

El archivo no fue proporcionado para esta revisión. Su formato, redacción concreta de los logros, enlaces y selección de datos personales quedan pendientes de inspección directa. La información del estudiante se registra como declaración, no como verificación del PDF.

Para revisar los logros de Feria Andina se cuenta con estos respaldos:

- **Aporte individual declarado:** revisar propuestas y criterios de aceptación, incorporar casos límite y decidir el alcance del indicador de paginación. La implementación y sus pruebas fueron realizadas por Codex con supervisión del estudiante, según la [bitácora M7](bitacora-m7.md).
- **Resultado de esa mejora:** 24 pruebas locales de frontend aprobadas, cuatro nuevas, con API simulada; PR #6 abierto al momento de la consulta.
- **Resultado colectivo del MVP:** 116 pruebas aprobadas en CI, 96 de API y 20 de frontend; las de API incluyen 22 integraciones con PostgreSQL, según la [bitácora M6](bitacora-m6.md).

Estas cifras pertenecen a momentos y alcances distintos. Las 24 pruebas posteriores no se suman a las 116 del MVP. No se atribuyen al estudiante todos los resultados del equipo ni una implementación manual exclusiva.

**Entrega prevista:** el estudiante entregará el PDF directamente en la plataforma del curso. No se publica en GitHub porque contiene datos personales de contacto. Esta bitácora no reproduce teléfono, correo, domicilio ni el contenido completo del CV.

## 4. Portfolio profesional

Se consultaron el [perfil público de GitHub](https://github.com/EquiverN) y el [README de perfil publicado](https://github.com/EquiverN/EquiverN/blob/main/README.md). El contenido del README se verificó mediante el conector de GitHub; la vista web del perfil fue accesible, pero no se usó para inferir por sí sola el contenido del README.

| Elemento solicitado | Evidencia encontrada en el README |
| --- | --- |
| Problema | Necesidad de las cooperativas artesanales de mostrar productos y organizar pedidos, stock y ventas. |
| Rol personal | Participación declarada en catálogo, pedidos, pruebas y experiencia de usuario; ejemplo concreto de revisión del alcance y criterios de paginación. Distingue los resultados colectivos. |
| Decisión técnica | Reutilizar el total de páginas ya calculado y acotar el cambio al indicador y sus pruebas. |
| Uso de IA | ChatGPT para interpretación, prompts y comunicación; Codex para implementación, pruebas, revisión y documentación; el estudiante revisó propuestas y tomó decisiones. |
| Impacto | Mejora del indicador de páginas y resultados técnicos documentados: 116 pruebas del MVP y 24 posteriores de frontend. No declara métricas de usuarios, ventas o adopción comercial. |
| Evidencias | Enlaces al repositorio, bitácoras, issue #5, PR #6, commit de la mejora, CI, recorrido HTTP y pitch. Se contrastaron las referencias principales indicadas en la sección 9. |

Los seis elementos solicitados están presentes. Sin embargo, **no se identificó una demo funcional independiente publicada**: el README declara esta limitación y remite a instrucciones de ejecución local. Por eso todavía falta el enlace a una demo requerido por el nivel Logrado de la rúbrica.

El [pitch del Módulo 8](https://drive.google.com/file/d/1IqU1J0O9AGajGyDyFHedHzChItu2kSVY/view?usp=sharing) es una presentación del proyecto. La consulta de Drive reconoció un archivo `video/mp4` y un permiso de lectura para cualquiera con el enlace. Esto verifica metadatos y configuración de acceso; no equivale a una reproducción anónima comprobada. No se reprodujo ni contrastó el contenido del video con el guion. Los 62 segundos constan como duración confirmada por el estudiante en la [bitácora M8](bitacora-m8.md), no como una medición nueva de M11.

El pitch y el recorrido HTTP son evidencias diferentes de una demo funcional independiente. No se modificó el portfolio publicado.

## 5. LinkedIn y propuestas de titular

Perfil informado: [LinkedIn profesional](https://www.linkedin.com/in/ezequiel-veron-39811423b/).

Las tres propuestas de titular preparadas fueron:

1. **Game Developer Junior | Unity & C# | Desarrollo asistido por IA.**
2. **Junior Unity Developer | C# | AI-Assisted Development.**
3. **Game Developer Junior | Unity y C# | Desarrollo de videojuegos y software.**

El titular propuesto para el perfil es la primera alternativa, en español y centrada en el rol y la especialidad. No se afirma que esté publicado.

La sección **Acerca de** fue actualizada según la confirmación del estudiante. El intento de lectura del perfil con la herramienta web no permitió acceder a su contenido. En consecuencia, no se verificaron directamente el titular visible, el texto de Acerca de, Feria Andina en Destacados o proyectos ni la coherencia completa con el CV. No corresponde inferir que faltan o que ya están actualizados.

## 6. Respuestas STAR

Respuestas proporcionadas por el estudiante para esta documentación. Se conserva la primera persona para su uso en entrevistas y se diferencia la revisión humana de la implementación asistida. Los resultados técnicos se contrastaron con las bitácoras; los aprendizajes expresados son declaraciones personales, no mediciones independientes.

### Respuesta 1 · Uso de IA con criterio

**Situación:** En Feria Andina detectamos que el catálogo mostraba la página actual, pero no indicaba cuántas páginas había en total.

**Tarea:** Mi responsabilidad era definir una mejora que facilitara la navegación de los compradores sin afectar las funcionalidades existentes.

**Acción:** Utilicé ChatGPT para preparar la propuesta y Codex para revisar los criterios de aceptación. Analicé sus sugerencias, incorporé casos límite y decidí mantener el alcance del cambio únicamente en el indicador de paginación y sus pruebas. Codex realizó la implementación y las verificaciones.

**Resultado:** La mejora quedó documentada en un pull request y se aprobaron 24 pruebas locales de frontend, incluyendo cuatro nuevas. Aprendí a utilizar la IA como herramienta de apoyo, manteniendo el control sobre las decisiones y los resultados.

**Contraste:** la [bitácora M7](bitacora-m7.md), el [issue #5](https://github.com/EquiverN/Feria-Andina/issues/5) y el [PR #6](https://github.com/EquiverN/Feria-Andina/pull/6) respaldan el problema, los criterios y el resultado. Las pruebas de interfaz usaron respuestas simuladas de la API. El PR continúa abierto: la respuesta no demuestra que la mejora esté integrada en `main` ni disponible en producción.

### Respuesta 2 · Aprendizaje y adaptación

**Situación:** Durante el AI Developer Accelerator participé en Feria Andina, una plataforma web destinada a cooperativas artesanales. Mi formación principal estaba orientada al desarrollo de videojuegos con Unity y C#.

**Tarea:** Necesitaba adaptarme al desarrollo web y participar en la construcción de un producto funcional junto con mi equipo.

**Acción:** Trabajé con tecnologías como React, TypeScript, Node.js y PostgreSQL, utilizando ChatGPT y Codex como herramientas de aprendizaje y desarrollo. Participé en las actividades relacionadas con el catálogo, los pedidos, las pruebas automatizadas y la documentación técnica, revisando las propuestas generadas por la IA.

**Resultado:** Nuestro equipo consiguió un MVP que superó 116 pruebas automatizadas, incluyendo 22 pruebas de integración con PostgreSQL. Esta experiencia me permitió ampliar mis conocimientos y fortalecer mis habilidades de adaptación, resolución de problemas y trabajo colaborativo.

**Contraste:** las [bitácoras M6](bitacora-m6.md) y [M8](bitacora-m8.md) respaldan el resultado y recogen la participación declarada. Las 116 pruebas corresponden a 96 de API y 20 de frontend en la corrida remota del MVP; las 22 integraciones están incluidas en las 96 de API. M6 también registra una ejecución anterior con 19 pruebas de frontend, que no es la usada para esta cifra. Se trata de un resultado colectivo, no de 116 pruebas escritas personalmente por el estudiante. La [bitácora M9](bitacora-m9.md) mantiene pendientes la retrospectiva y la validación colectiva de acuerdos: no se presentan aquí como experiencias ya realizadas.

## 7. Reflexión personal

**Borradores preparados con ChatGPT, pendientes de validación personal del estudiante.** No se presentan como reflexiones finales ya aprobadas.

- La línea del CV más difícil de convertir en logro fue mi participación en Feria Andina, porque necesitaba diferenciar mis aportes de los resultados colectivos y la asistencia de IA.
- Preferí un titular en español que reflejara mi especialidad en Unity y C#, evitando afirmaciones exageradas sobre mi experiencia.
- Me gustaría contar en el futuro una experiencia profesional desarrollando y publicando un videojuego comercial con mayor autonomía en C#.

La última respuesta expresa una aspiración futura; no acredita experiencia comercial ni un videojuego ya publicado.

## 8. Participación de ChatGPT, Codex y el estudiante

| Participante | Aporte y alcance |
| --- | --- |
| ChatGPT | Según lo informado, colaboró en la creación del CV y preparó los borradores de reflexión. La respuesta STAR 1 y M7 registran su asistencia en la propuesta de paginación. No se dispone aquí del PDF ni de una transcripción completa de esas conversaciones. |
| Codex | En M11 revisó el repositorio, preparó la rama aislada, contrastó bitácoras y enlaces, verificó el contenido del portfolio y los metadatos del pitch, documentó la rúbrica y creó esta bitácora. Intentó ejecutar las pruebas y registró su bloqueo. En M7 implementó la mejora y sus pruebas, según la evidencia histórica; esa implementación no se atribuye al estudiante como trabajo manual exclusivo. |
| Estudiante | Proporcionó el encargo, los datos del toolkit, las respuestas STAR y la rúbrica oficial; confirmó la actualización de Acerca de y definió los límites de publicación del CV. Le corresponde validar las reflexiones, revisar los materiales privados y aprobar la entrega y cualquier publicación futura. Las autorizaciones históricas de M7 no autorizan un commit o push de M11. |

La asistencia de IA no sustituye la validación personal de las experiencias ni transforma los resultados del equipo en logros exclusivamente individuales.

## 9. Evidencias, enlaces y verificaciones

Las consultas de esta sección corresponden a la revisión de M11. La accesibilidad mediante un conector autenticado no demuestra por sí sola acceso anónimo para un reclutador.

| Fuente | Verificación realizada y resultado |
| --- | --- |
| [Repositorio Feria Andina](https://github.com/EquiverN/Feria-Andina) | Remoto contrastado con la URL del encargo; rama M9 obtenida con `git fetch`. Base local de M11: `8a07f6d7717408ed4594c5e1cb91d7ab3ca59752`. |
| [Perfil GitHub](https://github.com/EquiverN) y [README del portfolio](https://github.com/EquiverN/EquiverN/blob/main/README.md) | Perfil accesible por web; README leído mediante el conector de GitHub. Contiene los seis elementos de la sección 4 y declara la ausencia de demo independiente. |
| [Repositorio M10](https://github.com/EquiverN/game-developer-learning-plan) | Repositorio y README accesibles mediante el conector; plan futuro independiente. No se modificó. |
| [Bitácora M6](bitacora-m6.md) y [recorrido HTTP](evidencias/m6/recorrido-http.md) | Archivos leídos en la base M9. Respaldan pruebas históricas, compra, idempotencia, stock y aislamiento. El recorrido visual completo de escritorio y móvil permanece pendiente. |
| [Primera corrida verde del MVP](https://github.com/EquiverN/Feria-Andina/actions/runs/47457783867) y [corrida final](https://github.com/EquiverN/Feria-Andina/actions/runs/47457984963) | Ambas consultadas mediante el conector: estado `completed`, conclusión `success`. Los conteos se contrastaron con M6 y la descripción del PR #3; no se reejecutaron estas corridas ni se auditaron sus logs completos en M11. |
| [PR #3 del MVP](https://github.com/EquiverN/Feria-Andina/pull/3) | Consultado: abierto, con destino `main`. Registra 96 pruebas de API, incluidas 22 integraciones, y 20 de frontend en CI. |
| [Bitácora M7](bitacora-m7.md), [issue #5](https://github.com/EquiverN/Feria-Andina/issues/5) y [PR #6](https://github.com/EquiverN/Feria-Andina/pull/6) | Bitácora leída; issue y PR consultados y abiertos. PR hacia `feature/mvp-m6`; descripción con 24 pruebas locales, cuatro nuevas, y API simulada. No equivale a despliegue ni merge. |
| [Bitácora M8](bitacora-m8.md) y [pitch en Drive](https://drive.google.com/file/d/1IqU1J0O9AGajGyDyFHedHzChItu2kSVY/view?usp=sharing) | Bitácora leída; metadatos de Drive confirman video MP4 y permiso de lector para cualquiera con enlace. Reproducción, contenido y duración no verificados directamente en M11. |
| [Bitácora M9](bitacora-m9.md) | Leída en la rama base y consultada en GitHub; diferencia preparación documental de retrospectiva, adopción y ejecución pendientes. |
| [LinkedIn](https://www.linkedin.com/in/ezequiel-veron-39811423b/) | Intento de consulta web sin acceso al contenido. Acerca de actualizado según el estudiante; titular y Destacados sin comprobar. |
| CV en PDF | Creación y características informadas por el estudiante. Archivo no inspeccionado, no incorporado al repositorio y entrega en plataforma pendiente de confirmar. |

### Comprobaciones locales de M11

- `git diff --check`: control de formato del worktree; el archivo nuevo también se verifica con `git diff --no-index --check` contra un archivo vacío, porque un archivo sin seguimiento no aparece en el diff normal.
- Control de alcance: comparación con la base M9 y estado del worktree para comprobar que solo se agrega `docs/bitacora-m11.md`.
- Control de conservación: comparación SHA-256 de los cuatro archivos con cambios previos del checkout original y revisión de su estado de Git.
- Revisión de enlaces relativos y del contenido de esta bitácora para excluir datos de contacto, credenciales y el PDF. Los enlaces profesionales solicitados se conservan como evidencias.
- Se intentó `npm.cmd test` tanto en `web/` como en `api/` del worktree. Ambos comandos terminaron con código 1 porque `vitest` no se reconoce como comando: no hay dependencias instaladas en esta copia. No llegaron a ejecutar casos. No se instalaron dependencias, ni se ejecutaron lint, typecheck, build o integraciones con PostgreSQL en M11.

**Resultado de los controles documentales:** `git diff --check` terminó con código 0. El control adicional del archivo sin seguimiento no emitió diagnósticos de whitespace; `--no-index` devolvió 1 por la diferencia con el archivo vacío. Los cinco destinos relativos únicos existen. La comparación de archivos versionados con M9 no mostró diferencias y el estado del worktree solo agregó `docs/bitacora-m11.md`. Los cuatro archivos con cambios previos conservaron sus hashes SHA-256 y el checkout original mantuvo su rama y estado. La revisión del texto no encontró datos de contacto innecesarios ni credenciales.

Las cifras de pruebas de las respuestas STAR son **resultados históricos documentados**, no resultados de nuevas ejecuciones de M11. Este cambio es exclusivamente documental.

## 10. Rúbrica oficial y autoevaluación provisional

Rúbrica oficial proporcionada por el estudiante para el Módulo 11. **Puntaje máximo: 100 puntos. Puntaje mínimo de aprobación: 60 puntos.** Cada criterio vale hasta 25 puntos.

| Criterio | Logrado · 25 puntos | En proceso · 15 puntos | Inicial · 5 puntos |
| --- | --- | --- | --- |
| CV técnico | El CV es de una página, en una columna y en PDF; presenta Feria Andina con logros (verbo, qué y resultado) respaldados por el proyecto, incluye links que funcionan y no tiene datos personales innecesarios. | El CV es correcto, pero mezcla tareas con logros, tiene más de una página o algún link no funciona. | Es una lista de tecnologías, no menciona el proyecto o incluye datos personales innecesarios. |
| Portfolio | El README del proyecto (o el README de perfil de GitHub) presenta Feria Andina como caso de estudio: problema, tu rol, una decisión técnica, uso de IA, impacto y links a la demo y al pitch. | Hay presentación, pero falta tu rol, el uso de IA o los links. | El README solo explica cómo instalar, o no hay portfolio. |
| LinkedIn | El perfil tiene titular con rol y especialidad, un «Acerca de» propio, Feria Andina en Destacados o en proyectos, y cuenta la misma historia que el CV. | El perfil está actualizado en parte: titular genérico, «Acerca de» poco propio o sin el proyecto. | El perfil no se actualizó o no coincide con el CV. |
| Respuestas STAR | Hay 2 respuestas STAR completas sobre situaciones reales del proyecto, con la acción en primera persona y un resultado concreto; al menos una muestra cómo usaste la IA con criterio. | Hay 2 respuestas, pero les falta una parte (sobre todo el resultado) o la acción es del equipo y no tuya. | Las respuestas son generales, sin ejemplos concretos. |

La siguiente autoevaluación usa esa rúbrica y solo la evidencia disponible. La falta de acceso no se interpreta como desempeño Inicial.

| Criterio | Autoevaluación provisional | Fundamento y pendiente |
| --- | --- | --- |
| CV técnico | **Sin puntaje asignado; pendiente de revisión del PDF.** | El estudiante informa el formato y el contenido. Falta comprobar directamente logros con verbo, qué y resultado, enlaces y ausencia de datos personales innecesarios. Se mantiene fuera de GitHub. |
| Portfolio | **En proceso · 15/25.** | Caso de estudio con problema, rol, decisión, IA, impacto y pitch verificados en el README. Falta una demo funcional independiente y su enlace; el pitch no cubre ese requisito. |
| LinkedIn | **Sin puntaje asignado; pendiente de verificación.** | Acerca de actualizado según confirmación. No se pudieron comprobar titular, texto propio, proyecto en Destacados o proyectos ni coherencia con el PDF. |
| Respuestas STAR | **Logrado · 25/25, provisional.** | Dos respuestas con las cuatro partes, acción en primera persona y resultados concretos respaldados por M6/M7; la primera explica decisiones humanas sobre IA. La segunda atribuye las 116 pruebas al equipo. Pendiente de revisión personal final antes de usarlas en entrevista. |

**Subtotal provisional de los dos criterios evaluables: 40 de 50 puntos posibles.** CV y LinkedIn representan otros 50 puntos todavía sin evaluar. No se calcula una nota final sobre 100 ni se declara alcanzado el mínimo de 60 puntos. La calificación oficial corresponde a la evaluación del curso.

## 11. Limitaciones y verificaciones pendientes

- Revisar el PDF del CV en un entorno privado: una página, una columna, logros respaldados, enlaces funcionales y datos de contacto pertinentes. Entregarlo en la plataforma del curso y confirmar esa entrega, sin publicarlo en GitHub.
- Verificar directamente en LinkedIn el titular publicado, Acerca de, Feria Andina en Destacados o proyectos y coherencia con el CV. La confirmación del estudiante sobre Acerca de se mantiene separada de la lectura directa pendiente.
- No se identificó una demo funcional independiente. Si se prepara en el futuro, requiere validación y un encargo aparte; esta documentación no crea ni publica una demo.
- Probar la reproducción anónima del pitch y contrastar contenido y duración si se requiere una validación audiovisual completa. Los metadatos y permisos consultados no sustituyen esa prueba.
- Validar personalmente los tres borradores de reflexión y la formulación de ambas respuestas STAR. No se inventan opiniones, experiencias, métricas comerciales ni aportes de otros integrantes.
- Las pruebas de aplicación de M11 quedaron bloqueadas por falta de Vitest en el worktree. Los resultados históricos no se presentan como reejecuciones actuales. No se leyeron ni modificaron archivos `.env`.
- El PR #3 y el PR #6 estaban abiertos al consultar GitHub. Las limitaciones visuales de M6 y las validaciones colectivas de M9 siguen registradas; no se declaran resueltas por este módulo.
- Completar la evaluación del CV y LinkedIn antes de cerrar la autoevaluación. El portfolio no alcanza todavía Logrado por faltar la demo independiente.
- La publicación de M11 queda pendiente de revisión y autorización del desarrollador. Propuesta de commit: `docs(m11): documentar toolkit de empleabilidad`. Futuro PR hacia `feature/colaboracion-m9`, exclusivamente con esta bitácora.
