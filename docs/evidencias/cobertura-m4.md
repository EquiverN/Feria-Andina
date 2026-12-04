# Evidencia de cobertura del Paso 1 del Módulo 4

Medición con Vitest `5.1.2` y `@vitest/coverage-v8` `5.1.2` en API y web. Se incluyeron las fuentes TypeScript de `api/` y las fuentes TypeScript y TSX de `web/src/`, aunque ningún test las importara. Los archivos de tests quedan fuera del cálculo. Los guiones indican que no hay elementos ejecutables para esa métrica o que no se detectaron líneas sin cubrir.

Pasaron 68 pruebas de API, incluidas las 7 integraciones con PostgreSQL real, y 11 de web. Se ejecutaron los 79 casos sin omisiones. TypeScript terminó sin errores en ambos componentes.

## Totales

| Componente | Líneas | Funciones | Ramas | Sentencias |
| --- | ---: | ---: | ---: | ---: |
| API | 90,38 % (188/208) | 94,44 % (34/36) | 89,92 % (125/139) | 90,52 % (191/211) |
| Web | 16,66 % (12/72) | 8,69 % (2/23) | 16,12 % (15/93) | 15,78 % (12/76) |

## API por archivo

| Archivo | Líneas | Funciones | Ramas | Sentencias | Líneas sin cubrir |
| --- | ---: | ---: | ---: | ---: | --- |
| `app.ts` | 100,00 % | 100,00 % | — | 100,00 % | — |
| `confirmar-pedido.ts` | 91,93 % | 100,00 % | 87,87 % | 92,18 % | 84, 109, 154, 182, 217 |
| `get-productos.ts` | 90,00 % | 100,00 % | 86,66 % | 90,00 % | 45, 53, 64, 135 |
| `pedidos.ts` | 96,00 % | 100,00 % | 95,65 % | 96,00 % | 51, 79 |
| `post-pedidos.ts` | 95,45 % | 100,00 % | 92,85 % | 95,55 % | 93–94 |
| `servidor.ts` | 0,00 % | 0,00 % | 0,00 % | 0,00 % | 4–6, 9–10, 12–13 |

## Web por archivo

| Archivo | Líneas | Funciones | Ramas | Sentencias | Líneas sin cubrir |
| --- | ---: | ---: | ---: | ---: | --- |
| `src/App.tsx` | 0,00 % | 0,00 % | 0,00 % | 0,00 % | 5, 7 |
| `src/hooks.ts` | 0,00 % | — | — | 0,00 % | 4–5 |
| `src/main.tsx` | 0,00 % | — | 0,00 % | 0,00 % | 7–9, 12 |
| `src/store.ts` | 0,00 % | — | — | 0,00 % | 4 |
| `src/carrito/calcularTotal.ts` | 100,00 % | 100,00 % | 100,00 % | 100,00 % | — |
| `src/catalogo/Catalogo.tsx` | 0,00 % | 0,00 % | 0,00 % | 0,00 % | 12–16, 18–20, 23–25, 28, 30, 39, 53, 71, 79 |
| `src/catalogo/TarjetaProducto.tsx` | 100,00 % | 100,00 % | 100,00 % | 100,00 % | — |
| `src/catalogo/catalogoSlice.ts` | 0,00 % | 0,00 % | 0,00 % | 0,00 % | 16, 23, 26, 30, 34, 45, 54–55, 57, 60, 63, 66–67, 69, 72–74, 76–77, 79, 83, 88, 90–91, 93–95, 98–100, 104–105, 107–108 |
| `src/catalogo/tiposCatalogo.ts` | — | — | — | — | — |

## Huecos y relevancia

- **Arranque de la API.** `servidor.ts` tiene 0 % de líneas. Supertest ejercita la fábrica Express, mientras que la lectura del puerto, la conexión del servidor con el pool y el manejador de errores del pool quedan sin una prueba de arranque. [Entrada del servidor](../../api/servidor.ts#L4)
- **Fallas excepcionales del pedido.** Quedan sin ejecutar la lectura que no encuentra un pedido tras reservar su clave, la actualización de stock que devuelve una cantidad inesperada de filas y el descarte del cliente si falla el `ROLLBACK`. Son defensas que evitan confirmar ante resultados incoherentes o devolver una conexión averiada al pool. La reversión normal sí se ejercitó en PostgreSQL real. [Servicio de confirmación](../../api/confirmar-pedido.ts#L108)
- **Validación de entradas.** Faltan ejemplos con cuerpo o ítem de pedido que no sea objeto y, en catálogo, parámetros desconocidos, una página con sintaxis inválida y una consulta sin total. Son casos que verifican las respuestas ante clientes malformados o resultados inesperados de la base. [Validador de pedidos](../../api/pedidos.ts#L49) · [Ruta de catálogo](../../api/get-productos.ts#L43)
- **Flujo web del catálogo.** `Catalogo.tsx` y `catalogoSlice.ts` tienen 0 % de líneas. Quedan sin pruebas automatizadas la carga y validación de respuestas, la paginación, el reintento y el descarte de respuestas de consultas anteriores. Una regresión puede impedir navegar el catálogo o mostrar resultados desactualizados. [Pantalla de catálogo](../../web/src/catalogo/Catalogo.tsx) · [Estado del catálogo](../../web/src/catalogo/catalogoSlice.ts)
- **Montaje web.** `App.tsx`, `main.tsx`, `store.ts` y `hooks.ts` tienen 0 % de líneas. Los casos que cubren la tarjeta y el cálculo del carrito dejan pendiente una prueba de montaje de la aplicación con su store real. [Entrada web](../../web/src/main.tsx) · [Store](../../web/src/store.ts)

## Reproducción

Para API, cargar `DATABASE_URL_PRUEBAS_PEDIDOS` con el procedimiento local de la bitácora antes de ejecutar el comando desde `api/`. Para web, ejecutar el segundo comando desde `web/`. Ambos generan HTML, JSON detallado y JSON de resumen en sus carpetas `coverage/`.

```powershell
npm.cmd test -- --reporter=verbose --coverage.enabled --coverage.provider=v8 '--coverage.exclude=**/*.test.*' --coverage.reporter=text --coverage.reporter=json-summary --coverage.reporter=json --coverage.reporter=html '--coverage.include=**/*.ts'
```

```powershell
npm.cmd test -- --reporter=verbose --coverage.enabled --coverage.provider=v8 '--coverage.exclude=**/*.test.*' --coverage.reporter=text --coverage.reporter=json-summary --coverage.reporter=json --coverage.reporter=html '--coverage.include=src/**/*.{ts,tsx}'
```

Los HTML locales quedan en `api/coverage/index.html` y `web/coverage/index.html`. Este archivo conserva las métricas y líneas detectadas con rutas relativas. [Configuración de cobertura de Vitest](https://vitest.dev/config/coverage#coverage-include)
