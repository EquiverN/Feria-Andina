# Bitácora M5 · Automatización del ciclo de desarrollo

## Pedido y base de trabajo

El 4 de diciembre de 2026, el encargo fue «Realizá el Módulo 5 de Feria
Andina: Automatización del ciclo de desarrollo». Estos fragmentos del
pedido guiaron las comprobaciones.

- «Primero leé AGENTS.md, verificá Git y comprobá que estén disponibles los cambios del Módulo 4».
- «Verificá el README en una copia limpia siguiendo todos sus comandos y corregí los errores encontrados».
- «Compará el OpenAPI con las rutas, parámetros, validaciones y respuestas reales».
- «Revisá el historial y los tags para determinar la versión correspondiente según SemVer».
- «No ocultes errores ni desactives tests para conseguir resultados exitosos».
- «Utilizá la skill para generar una descripción del futuro PR con qué cambia, por qué, cómo probarlo y riesgos».
- «Dejá pendientes los enlaces al PR y a las corridas roja y verde hasta que existan realmente».

El directorio original era el repositorio didáctico de la clase 4. Su
`main` estaba en `878077e`, con `package-lock.json` reportado como modificado
por finales de línea y `=` y `revision-cruzada/` sin seguimiento. El
`package-lock.json` normalizado tenía el mismo hash que en `HEAD`. Las
ramas locales solo tenían la API didáctica en memoria, sin el backend de
pedidos, frontend ni migraciones del proyecto.

El repositorio conectado sí tenía el Módulo 4. Leí sus instrucciones y
cloné `feature/calidad-m4` en una carpeta separada. Confirmé el árbol limpio,
el commit `1f1c8de`, los paquetes `api/` y `web/`, las dos migraciones y la
evidencia del módulo. Creé ahí `feature/automatizacion-m5`. El directorio
original conservó su estado. El `origin/main` de ese clon está en
`e9031a9` y todavía no contiene los nueve commits que aporta la rama de M4.
Un futuro PR directo a `main` incluiría esos cambios hasta que estén
integrados. [Base del Módulo 4](https://github.com/EquiverN/Feria-Andina/tree/1f1c8de). [Evidencia de cobertura](evidencias/cobertura-m4.md).

## README y verificación en copia limpia

| Hallazgo observado | Corrección o verificación |
| --- | --- |
| El README raíz del proyecto tenía una descripción de dos líneas y carecía de instalación, migraciones, arranque y verificación. | Los comandos se derivaron de `api/package.json` y `web/package.json`, sus lockfiles y las migraciones existentes. |
| El README didáctico anterior usaba `npm`. En PowerShell, `npm ci`, `npm test` y `npm run lint` intentaron cargar `npm.ps1` y la política de ejecución los bloqueó. | Repetí los comandos de instalación y verificación con `npm.cmd`. El README nuevo usa ese ejecutable en PowerShell e identifica `npm` para otras terminales. |
| `npm test` de la API sin `DATABASE_URL_PRUEBAS_PEDIDOS` dejó fuera ocho integraciones del M4. | La guía prepara una base separada. Tanto `check` como CI usan `test:completo`, que exige la variable antes de iniciar Vitest. Comprobé que devuelve código 1 con un mensaje claro si falta. |

Preparé una copia nueva a partir de `1f1c8de` y los archivos de M5, sin
`node_modules` ni configuración local. Usé Node.js 26.13.1, npm 11.20.0
y una instancia descartable de PostgreSQL 18.7 en loopback. Desde esa copia,
instalé con los dos lockfiles, creé las dos bases, apliqué las migraciones y
cargué el dato de demostración. El catálogo devolvió `Manta` a `1250.00`,
`limite: 20` y `total: 1`. Vite sirvió la página y el proxy devolvió el
mismo catálogo. El POST del servidor estándar respondió `401`.
[README verificado](../README.md).

El sandbox de Windows rechazó el arranque de PostgreSQL vía `pg_ctl` y
`taskkill` dentro de la prueba de arranque. Volví a ejecutar esos pasos
con los permisos necesarios, sin cambiar ni excluir pruebas. `npm run check`
pasó los 70 casos de API (8 con PostgreSQL) y 11 de frontend, con ambas
verificaciones de lint. Los dos `typecheck` y `npm run build --prefix web`
también terminaron con código 0.

## Comparación OpenAPI

| Operación | Código y pruebas contrastados | Contrato resultante |
| --- | --- | --- |
| `GET /api/v1/productos` | [Ruta y consulta](../api/get-productos.ts), [pruebas HTTP](../api/get-productos.test.mjs) | `cooperativaId` UUID obligatorio, `pagina` entero positivo con valor inicial 1 y tope derivado del desplazamiento seguro de 20. Rechaza parámetros desconocidos y repetidos. `200` devuelve `datos`, `pagina`, `limite`, `total` y admite `datos: []`. `400` para validación, `404` para cooperativa inexistente y `500` genérico. |
| `POST /api/v1/pedidos` | [Montaje](../api/app.ts), [router](../api/post-pedidos.ts), [validador](../api/pedidos.ts), [transacción](../api/confirmar-pedido.ts), [pruebas HTTP](../api/post-pedidos.test.mjs) y [PostgreSQL](../api/post-pedidos.postgres.test.mjs) | Bearer y rol comprador con verificador configurado. Cuerpo JSON estricto, UUID, líneas únicas, cantidad entera positiva y precio decimal como cadena. `201` con `Location`, `200` para reintentos equivalentes y `400/401/403/404/409/500` con los códigos de error del router. El arranque estándar devuelve `401`. |

El contrato incluye las dos operaciones montadas. La cabecera `Location`
representa la ruta que devuelve la creación. La API todavía no monta una
operación de lectura de pedidos en esa ruta. Redocly CLI 2.87.0 validó el
OpenAPI 3.1.1 con el conjunto de reglas `spec`. [Contrato OpenAPI](openapi.yaml). [Especificación OpenAPI](https://spec.openapis.org/oas/v3.1.1.html).

## SemVer y changelog

La candidata de mantenimiento del paquete API es `0.1.1`, tomando como
base su versión declarada `0.1.0` en el Módulo 4. El Módulo 5 corrige la
documentación de instalación y automatiza verificaciones, con el contrato
público y la lógica de negocio de esa base conservados. El incremento
patch describe ese alcance de mantenimiento. Los cambios heredados de M3
y M4 en el PR se revisan por separado al decidir una versión conjunta del
proyecto. El frontend declara `1.0.0`. El repositorio carece de tags y
releases, por lo que la candidata sigue en `[Unreleased]`.
[Changelog](../CHANGELOG.md). [SemVer](https://semver.org/spec/v2.0.0.html).

## Automatizaciones y revisión

- Los jobs independientes de CI ejecutan `npm ci`, lint y tests en `api/` y `web/` para cada PR hacia `main`, con `contents: read`. La API usa el contenedor `postgres:18.7` con puerto asignado al job. Verifiqué las versiones en los repositorios oficiales. [Workflow](../.github/workflows/ci.yml). [checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1). [setup-node v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0). [Imagen oficial](https://github.com/docker-library/official-images/blob/master/library/postgres).
- `actionlint` 1.7.12 marcó el índice numérico de `ports[5432]`, que espera una clave de texto. Pasó al usar `ports['5432']`. La validación fue local.
- `npm run check` reutiliza los mismos scripts que CI. El lint usa TypeScript ya instalado, con controles de declaraciones y parámetros sin uso y de caída entre casos `switch`. Los lockfiles, la lógica de negocio y las suites se conservaron.
- Leí y apliqué la skill local `describir-pr` al diff, al estado de Git y a las verificaciones observadas. El validador de `skill-creator` confirmó su formato. [Skill](../.agents/skills/describir-pr/SKILL.md). [Borrador de PR](pr-m5.md).

- Revisé el diff completo contra la base y los archivos nuevos. El inventario de Git excluye los archivos de entorno reales. El escaneo de patrones de secretos solo encontró los dos marcadores esperados de `.env.example`.

## Publicación y corridas de GitHub Actions

El 4 de diciembre de 2026 se autorizó publicar exclusivamente
`feature/automatizacion-m5` y abrir un PR en borrador hacia `main`.
Separé los commits iniciales en documentación del contrato y entorno, CI
y preparación del PR. La descripción generada por la skill aclara que el
diff del PR incluye los módulos 3 y 4 porque todavía no están integrados
en `main`. Volví a revisar el árbol publicable y los nueve commits
heredados. Los únicos resultados del escaneo de secretos fueron los
marcadores de `.env.example` en el archivo de ejemplo de M5. Confirmé que
el repositorio oficial sigue sin tags ni releases y conservé `0.1.1`
como candidata de mantenimiento en `[Unreleased]`.

| Evidencia | Commit | Resultado comprobado |
| --- | --- | --- |
| [PR #2 en borrador](https://github.com/EquiverN/Feria-Andina/pull/2) | — | `feature/automatizacion-m5` hacia `main`. |
| [Corrida inicial](https://github.com/EquiverN/Feria-Andina/actions/runs/47409667332) | `426e123` | API y frontend en verde. GitHub Actions registró 70 tests de API y 11 de frontend. |
| [Corrida roja](https://github.com/EquiverN/Feria-Andina/actions/runs/47409854963) | `dbf4725` | API pasó. Frontend pasó instalación y lint, y falló en el paso `npm test` con 1 prueba fallida y 10 aprobadas. |
| [Corrida verde](https://github.com/EquiverN/Feria-Andina/actions/runs/47410047256) | `8bbc882` | Restaurada la expectativa original. Pasaron instalación, lint y tests en ambos jobs. API aprobó 70 tests, incluidas las 8 integraciones con PostgreSQL, y frontend aprobó 11. |

Para la prueba controlada cambié únicamente la expectativa del caso
«devuelve cero para un carrito vacío» en
[`web/src/carrito/calcularTotal.test.ts`](../web/src/carrito/calcularTotal.test.ts).
Sustituí `.toBe(0)` por `.toBe(1)` y confirmé en el runner el mensaje
`AssertionError: expected +0 to be 1` y el código de salida 1.
Después restauré el contenido exacto del test de la corrida inicial y
publiqué la restauración en un commit separado. [Log del job que falló](https://github.com/EquiverN/Feria-Andina/actions/runs/47409854963/job/145310133891).

La consulta de la rama `main` devolvió `protected: false` y los checks
obligatorios deshabilitados. La consulta de reglas activas para la rama
devolvió una lista vacía. Dejé intacta la configuración del repositorio.
[Estado de main](https://api.github.com/repos/EquiverN/Feria-Andina/branches/main). [Reglas activas](https://api.github.com/repos/EquiverN/Feria-Andina/rules/branches/main).

La verificación posterior a la publicación de evidencia terminó en verde en la [corrida 47410302408](https://github.com/EquiverN/Feria-Andina/actions/runs/47410302408), con 70 tests de API y 11 de frontend. Las verificaciones posteriores quedan visibles en los
[checks del PR #2](https://github.com/EquiverN/Feria-Andina/pull/2/checks).

La revisión de entrega confirmó HTTP 200 en los enlaces del repositorio, rama, PR, corridas roja y verde, CI posterior y bitácora publicada. Se actualizó la descripción del PR y su copia local con los resultados observados. La revisión del PR en borrador y la decisión de protección de main quedan a cargo del equipo.
