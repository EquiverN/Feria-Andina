# Changelog

Este archivo registra los cambios destacados de Feria Andina. El formato sigue
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) y el proyecto usa
[SemVer](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

La candidata de mantenimiento del paquete API es `0.1.1`, tomando como
base su versión declarada `0.1.0` en el Módulo 4. El Módulo 5 corrige la
documentación de instalación y automatiza verificaciones, con el contrato
público y la lógica de negocio de esa base conservados. El incremento
patch describe ese alcance de mantenimiento. Los cambios heredados de M3
y M4 en el PR se revisan por separado al decidir una versión conjunta del
proyecto. El frontend declara `1.0.0`. El repositorio carece de tags y
releases, por lo que la candidata sigue en `[Unreleased]`.

### Added

- Guía de instalación, arranque y verificación local con un ejemplo de entorno.
- Contrato OpenAPI de las rutas implementadas de productos y pedidos.
- CI de API y frontend para PR hacia `main`, con PostgreSQL para las integraciones.
- Comando `npm run check` y skill de Codex para preparar la descripción de un PR.
