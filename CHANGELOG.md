# Changelog

Este archivo registra los cambios destacados de Feria Andina. El formato sigue
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) y el proyecto usa
[SemVer](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

El Módulo 6 agrega funcionalidades compatibles con el contrato existente.
`0.2.0` es la candidata de la API según SemVer. La candidata de
mantenimiento `0.1.1` del Módulo 5 está documentada en su
[bitácora](docs/bitacora-m5.md).

### Added

- Inicio y cierre de sesión con roles de comprador y cooperativa.
- Administración de productos, bajas lógicas y edición de stock con
  detección de conflictos concurrentes.
- Recorrido web de compra, confirmación, historial y gestión de pedidos
  hasta la entrega.
- Ventas por producto y por mes de entrega, con precios históricos y
  aislamiento por cooperativa.
- Carga de demostración de dos cooperativas y pruebas unitarias y de
  integración con PostgreSQL para los flujos del MVP.

- Guía de instalación, arranque y verificación local con un ejemplo de entorno.
- Contrato OpenAPI de las rutas implementadas de productos y pedidos.
- CI de API y frontend para PR hacia `main`, con PostgreSQL para las integraciones.
- Comando `npm run check` y skill de Codex para preparar la descripción de un PR.

### Changed

- El catálogo incorpora selección de cooperativa y carrito en una interfaz adaptable.
- La verificación de frontend incluye el build de Vite en CI y en `npm run check`.
