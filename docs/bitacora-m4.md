# Bitácora M4 · Control de stock de pedidos

## Paso 1 · Regla de negocio

El contrato del Módulo 2 permite confirmar un pedido cuando cada cantidad es un entero positivo y alcanza el stock de su producto. Pedir todo el saldo disponible deja el stock en cero. Al confirmar un pedido, el servicio guardará el pedido y descontará el stock en una sola transacción. [Contrato de pedidos](api-pedidos.md#confirmación-y-stock)

## Casos propuestos y validados

Los casos de esta tabla fueron aprobados para el Paso 1. Los resultados se observaron al ejecutar las funciones de validación y cálculo de saldo con Vitest.

| Entrada | Resultado observado |
| --- | --- |
| Stock 5 y cantidad 4 | Saldo 1. |
| Stock 5 y cantidad 5 | Saldo 0. |
| Stock 5 y cantidad 6 | `STOCK_INSUFICIENTE`. |
| Stock 0 y cantidad 1 | `STOCK_INSUFICIENTE`. |
| Stock 1 y cantidad 1 | Saldo 0. |
| Cantidad cero, negativa, decimal, como texto, nula u omitida | `DATOS_INVALIDOS` en el cálculo y en la validación de la solicitud. |
| Carrito vacío | `DATOS_INVALIDOS` en `items`. |
| Producto repetido | `DATOS_INVALIDOS` en la segunda línea, también si el UUID cambia de mayúsculas a minúsculas. |
| UUID inválido | `DATOS_INVALIDOS` en el campo correspondiente a producto, cooperativa o clave de confirmación. |

También se comprobó que se aceptan una unidad y los precios esperados dentro del formato decimal del contrato. Se probaron el límite de `numeric(12,2)`, importes fuera de rango o con formato inválido y campos desconocidos como `comprador_id` y `stock_disponible`. [Tests unitarios](../api/pedidos.test.ts)

## Casos postergados

| Caso propuesto | Estado |
| --- | --- |
| Confirmar compras separadas para dos cooperativas | Postergado por decisión del módulo. |
| Dos compras simultáneas con stock suficiente | Postergado por decisión del módulo. |
| Producto o cooperativa inexistente y carrito con productos de más de una cooperativa | Pendientes de integración. |
| Descuento persistido de uno o varios productos y reversión completa si falla una línea | Pendientes de integración. |
| Producto inactivo o cambio de precio en catálogo | Pendientes de integración. |
| Dos compras simultáneas por la última unidad | Pendiente de integración con PostgreSQL. |
| Reintento con contenido equivalente y reutilización de la clave con otra cantidad | Pendientes de integración. |

La suite del Paso 1 prueba el cálculo en memoria. La ruta `POST /api/v1/pedidos`, la autenticación y la base PostgreSQL de prueba quedan para la integración. El servicio deberá calcular el saldo con el stock vigente de la fila bloqueada. [Lógica reutilizable](../api/pedidos.ts)

## Ejecución

| Componente | Comando | Resultado |
| --- | --- | --- |
| API | `npm.cmd test -- --reporter=verbose` | 42 aprobadas. 34 unitarias nuevas y 8 existentes del catálogo. |
| Web | `npm.cmd test` | 11 aprobadas. |
| API y web | `npm.cmd run typecheck` en cada componente | Ambos chequeos terminaron sin errores. |

## Prueba controlada del límite de stock

Revisé los 34 casos unitarios contra la regla de stock y las validaciones del contrato del Módulo 2. Las pruebas verifican el saldo o el código de rechazo y, para entradas inválidas, también el campo correspondiente. Están escritas en TypeScript estricto con Vitest, con casos parametrizados para los límites y las variantes de entrada. [Contrato de pedidos](api-pedidos.md#pedidos) · [Tests unitarios](../api/pedidos.test.ts) · [Convenciones](../AGENTS.md)

Cambié temporalmente `cantidad > stockDisponible` por `cantidad >= stockDisponible` en `api/pedidos.ts`. Ejecuté `npm.cmd test -- pedidos.test.ts --reporter=verbose` desde `api/`.

| Entrada | Resultado esperado por el test | Resultado con el cambio temporal |
| --- | --- | --- |
| Stock 5 y cantidad 5 | Éxito con saldo 0. | Falló. Recibió `STOCK_INSUFICIENTE`. |
| Stock 1 y cantidad 1 | Éxito con saldo 0. | Falló. Recibió `STOCK_INSUFICIENTE`. |

Vitest informó **2 fallidas y 32 aprobadas de 34**, con código de salida `1`. Restauré `api/pedidos.ts` y comprobé que su SHA-256 coincidía con el de antes de la prueba.

Con la comparación correcta restaurada, volví a ejecutar las suites completas. Pasaron **42 pruebas de API y 11 de web**. `npm.cmd run typecheck` terminó sin errores en ambos componentes.
