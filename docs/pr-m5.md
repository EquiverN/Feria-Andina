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
API y del proxy de Vite.

GitHub Actions ejecutó instalación limpia, lint y tests de ambos componentes.
La API aprobó 70 tests, incluidas 8 integraciones con PostgreSQL 18.7, y el
frontend aprobó 11 tests.

- [Corrida roja controlada](https://github.com/EquiverN/Feria-Andina/actions/runs/47409854963). Falló únicamente «devuelve cero para un carrito vacío» al cambiar temporalmente `.toBe(0)` por `.toBe(1)`. Frontend registró 1 fallo y 10 aprobados. API pasó.
- [Corrida verde tras la restauración](https://github.com/EquiverN/Feria-Andina/actions/runs/47410047256). Pasaron los 81 tests con la expectativa original.
- [Verificación de la bitácora publicada](https://github.com/EquiverN/Feria-Andina/actions/runs/47410302408). Ambos jobs terminaron en verde.

## Riesgos

- Este PR hacia `main` incluye cambios heredados de los módulos 3 y 4 porque todavía no están integrados en `main`. La rama parte de `feature/calidad-m4` en `1f1c8de`. La base del PR está en `e9031a9`.
- El arranque de la API carece de un verificador de tokens. La confirmación de pedidos queda en `401` desde ese arranque. Las pruebas cubren el flujo con dependencias inyectadas.
- La candidata `0.1.1` corresponde al mantenimiento de M5 sobre la API `0.1.0` de M4. El changelog mantiene `[Unreleased]` y el repositorio carece de tags y releases. El alcance heredado de M3 y M4 requiere considerarse al decidir una versión conjunta.

[Bitácora del Módulo 5](bitacora-m5.md)
