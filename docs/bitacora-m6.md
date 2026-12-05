# Bitácora M6 · MVP de Feria Andina

## Encargo y punto de partida

El pedido fue completar el MVP de Feria Andina para el curso AI Developer
Accelerator & Professional Skills. El 4 de diciembre de 2026 se retomó el
trabajo con estas indicaciones del encargo.

- «Utilizá como base el último commit publicado del Módulo 5».
- «Conservá las garantías implementadas anteriormente».
- «Verificá que ninguna cooperativa pueda acceder o modificar los datos de otra».
- «Verificá el recorrido completo desde el navegador».
- «Si encontrás un bloqueo, registralo y continuá con las tareas independientes».

La copia independiente ya estaba en `feature/mvp-m6`, con cambios de trabajo
sin commit. La comparación en GitHub dio adelantados 0 y atrasados 0 para
`feature/automatizacion-m5` contra `ef6d3e2`. La rama publicada de M5
seguía en ese commit. [Commit base](https://github.com/EquiverN/Feria-Andina/commit/ef6d3e2607d8f0874770a3955e86f892b7771abe).

Al retomar, el catálogo y la confirmación transaccional venían de los
módulos anteriores. La rama ya contenía autenticación, gestión, ventas,
nueve pantallas, datos de demo, pruebas del MVP y una captura previa.
Quedaban pendientes la validación final, cerrar fallos encontrados y
actualizar los documentos, que aún describían el Módulo 5.

## Decisiones y correcciones

| Tema | Decisión o ajuste |
| --- | --- |
| Sesión y roles | El servidor verifica un token opaco de ocho horas y almacena su resumen. Las contraseñas usan scrypt con sales individuales. La interfaz conserva la sesión y la bolsa en memoria. |
| Catálogo y stock | Se mantuvieron las rutas de catálogo y confirmación existentes. La edición valida el stock observado y la baja conserva el historial. |
| Reintentos | Los cambios efectivos de la bolsa generan una clave. La misma cantidad conserva la clave vigente. La respuesta tardía solo vacía la bolsa que originó el pedido. |
| Pedidos | Un pedido propio solo avanza de recibido a preparado y luego a entregado. El servidor rechaza saltos, retrocesos, valores de otro tipo y cambios de otra cooperativa. |
| Ventas | Se usa una consulta parametrizada para las dos agrupaciones. Solo cuenta `entregado` por fecha local de Jujuy. Importes y unidades conservan precisión para volúmenes grandes. |
| Gráficos | Se evaluó incorporar Recharts. Los gráficos de barras de CSS y una tabla mensual visible a demanda cubren los datos, conservando los lockfiles del proyecto. |
| Demo | La carga se separó de las migraciones. Se verificó que dos ejecuciones dejan los mismos conteos iniciales. Los pedidos de ejemplo usan fechas pasadas o actuales para poder editarlos. |
| CI | Se conservó el job de PostgreSQL y se incorporó el build de frontend. El lint de Vite volvió a pasar al restaurar el proxy local del Módulo 5. |

## Comprobaciones

- Node.js 26.13.1, npm 11.20.0 y PostgreSQL local 18.7. Se instaló la
  copia limpia desde los dos lockfiles usando la caché local de npm.
- Se aplicaron las tres migraciones y se ejecutó la carga dos veces. Los
  conteos antes del recorrido fueron 2 cooperativas, 3 cuentas, 6 productos y
  8 pedidos.
- Se probó la actualización de una base con las migraciones de M5.
  La tercera migración creó `sesion` y conservó un producto previo con
  sus dos unidades de stock.
- La prueba de arranque heredada necesitó ejecutar `taskkill` fuera del
  sandbox de Windows para cerrar el proceso que había iniciado. La prueba
  completa pasó con esa autorización y mantuvo sus aserciones.
- Un primer comando de copia dejó duplicados en la raíz del directorio
  de trabajo. Se compararon sus hashes con los originales, se retiraron
  los duplicados y se restauraron el README y el manifest raíz del MVP.
- `npm run check` y ambos `typecheck` pasaron en la copia limpia. La API
  registró 96 pruebas, incluidas 22 con PostgreSQL. El frontend registró
  19 pruebas, incluidas dos integraciones de interfaz con API simulada.
  El build de Vite terminó correctamente.
- Redocly 2.87.0 validó el OpenAPI con el conjunto `spec` y actionlint
  1.7.12 validó el workflow localmente.
- Se ejecutó el recorrido de compra, gestión, ventas y aislamiento por
  HTTP contra la aplicación levantada desde la copia limpia. El control de
  Chrome se detuvo al no poder verificar la URL de la ventana en Windows.
  La validación visual de escritorio del recorrido completo y la
  validación móvil siguen pendientes. [Resultados HTTP y captura previa](evidencias/m6/recorrido-http.md).

## Archivos del módulo

| Área | Archivos relativos a la raíz |
| --- | --- |
| API | `api/app.ts`, `api/servidor.ts`, `api/autenticacion.ts`, `api/rutas-mvp.ts`, `api/validaciones-mvp.ts`, `api/003-sesiones.sql`, `api/preparar-demo.ts`, `api/package.json` |
| React | `web/index.html`, `web/src/App.tsx`, `web/src/Compra.tsx`, `web/src/Panel.tsx`, `web/src/api.ts`, `web/src/useCarga.ts`, `web/src/store.ts`, `web/src/compraSlice.ts`, `web/src/estilos.css`, `web/src/catalogo/Catalogo.tsx`, `web/src/catalogo/TarjetaProducto.tsx`, `web/src/catalogo/TarjetaProducto.module.css` |
| Imágenes | `web/public/imagenes/README.md`, `web/public/imagenes/origen.png`, `web/public/imagenes/ceramica.png`, `web/public/imagenes/quinua.png`, `web/public/imagenes/textil.png` |
| Pruebas y CI | `api/autenticacion.test.ts`, `api/mvp.postgres.test.mjs`, `web/src/App.test.tsx`, `web/src/compraSlice.test.ts`, `.github/workflows/ci.yml`, `package.json` |
| Guías y evidencias | `README.md`, `.env.example`, `.gitignore`, `CHANGELOG.md`, `docs/openapi.yaml`, `docs/bitacora-m6.md`, `docs/evidencias/m6/recorrido-http.md`, `docs/evidencias/m6/inicio-escritorio.jpg` |

## Impacto de la IA

Codex comparó el estado de la rama con el encargo, conservó la lógica de
pedidos de módulos anteriores y propuso correcciones para consistencia de
stock, idempotencia y precisión de importes. También amplió las pruebas y
actualizó la documentación a partir de verificaciones ejecutadas. Las
imágenes ilustrativas de la demo se generaron con OpenAI y conservan
metadatos C2PA. La aprobación final corresponde al desarrollador.

## Publicación y GitHub Actions

El 4 de diciembre de 2026 se autorizó publicar la rama `feature/mvp-m6`.
Se registraron el MVP existente y su documentación en dos commits. La
revisión previa incluyó el árbol publicable y los 16 commits de la base
del Módulo 5 que todavía faltan en `main`. El único archivo de entorno
versionado es `.env.example`, con marcadores locales y una clave ficticia
para la demo. El escaneo de los archivos publicables no detectó
credenciales reales.

- El PR #3 se abrió en borrador hacia `main`. El diff incluye los módulos
  previos que siguen pendientes de integración.
  [Repositorio](https://github.com/EquiverN/Feria-Andina).
  [Rama](https://github.com/EquiverN/Feria-Andina/tree/feature/mvp-m6).
  [PR #3](https://github.com/EquiverN/Feria-Andina/pull/3).
- En la revisión de publicación pasaron ambos lint, las 20 pruebas de
  frontend y su build. La API aprobó 74 pruebas locales al repetir la
  suite con permiso para cerrar el proceso de arranque de Windows. Las
  22 integraciones que requieren PostgreSQL se ejecutaron en CI.
- La primera corrida remota, sobre `1ccd38f`, terminó en verde en ambos
  jobs. Pasaron las 96 pruebas de API, incluidas las 22 integraciones
  con PostgreSQL, y las 20 pruebas de frontend junto con el build.
  [Corrida verde](https://github.com/EquiverN/Feria-Andina/actions/runs/47457783867).
  [Checks del PR](https://github.com/EquiverN/Feria-Andina/pull/3/checks).
