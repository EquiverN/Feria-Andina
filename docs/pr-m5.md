# chore: automatizar verificaciones y documentar Feria Andina

## Qué cambia

- Agrega una guía de instalación y arranque, un ejemplo de entorno y el contrato OpenAPI del catálogo y la confirmación de pedidos.
- Ejecuta instalación limpia, lint y pruebas de API y frontend en cada PR hacia `main`. El job de API levanta PostgreSQL 18.7 para las integraciones.
- Incorpora `npm run check`, un changelog, una skill de Codex para redactar PRs y la bitácora de verificación del módulo.

## Por qué

La instalación, el contrato HTTP y la verificación estaban dispersos entre
los módulos previos. La guía reúne los pasos de desarrollo y CI ejecuta
también los casos de PostgreSQL, que requieren una conexión explícita.

## Cómo probarlo

1. Con Node.js 26, ejecutá `npm ci --prefix api` y `npm ci --prefix web`.
2. Prepará una base PostgreSQL de pruebas y exportá `DATABASE_URL_PRUEBAS_PEDIDOS` según el [README](../README.md#verificación).
3. Ejecutá `npm run check` y `npm run build --prefix web`. En PowerShell usá `npm.cmd` si está bloqueado el shim de scripts.

La verificación local en una copia limpia pasó 70 tests de API, incluidas
8 integraciones con PostgreSQL real, y 11 de frontend. También pasaron ambos
lint, ambos typechecks, el build de web, la validación OpenAPI y `actionlint`.
El arranque local sirvió el catálogo con los datos de ejemplo a través de la
API y del proxy de Vite. Las corridas de GitHub Actions están pendientes.

## Riesgos

- Este PR hacia `main` incluye cambios heredados de los módulos 3 y 4 porque todavía no están integrados en `main`. La rama parte de `feature/calidad-m4` en `1f1c8de`. La base del PR está en `e9031a9`.
- El arranque de la API carece de un verificador de tokens. La confirmación de pedidos queda en `401` desde ese arranque. Las pruebas cubren el flujo con dependencias inyectadas.
- El servicio PostgreSQL de CI es temporal y los resultados del runner remoto están pendientes. La prueba local usó PostgreSQL 18.7 en Windows.

[Bitácora del Módulo 5](bitacora-m5.md)
