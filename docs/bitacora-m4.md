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

## Casos postergados en la etapa unitaria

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

## Integración con PostgreSQL real

Preparé PostgreSQL 18.7 para Windows con el ZIP oficial de EDB y verifiqué su SHA-256 publicado. El servidor corre solo en `127.0.0.1:55432` desde `%LOCALAPPDATA%\FeriaAndina\postgres-m4`, sin servicio de Windows ni permisos de administrador. Creé la base exclusiva `feria_andina_m4_pruebas` y apliqué `001-catalogo.sql` y `002-pedidos.sql`. Confirmé las cinco tablas esperadas. [Binarios oficiales de EDB](https://www.enterprisedb.com/download-postgresql-binaries)

Configuré `DATABASE_URL_PRUEBAS_PEDIDOS` en el proceso de PowerShell que inició Vitest. La contraseña está cifrada con DPAPI en la carpeta local, fuera del repositorio. `git check-ignore` confirmó que se excluyen `.env` y `.env.*` en la raíz, `api` y `web`. `.env.example` es la excepción de plantilla y no hay archivos `.env` versionados. La autenticación simulada se limita a la suite de pruebas.

Supertest llamó a la aplicación Express y cada caso consultó las tablas de PostgreSQL para verificar los stocks, las cabeceras y los detalles. La suite aplicó las migraciones en un esquema propio y lo eliminó al terminar. La comprobación posterior encontró las cinco tablas migradas en `public`, cero pedidos, cero productos y cero esquemas temporales. [Suite de integración](../api/post-pedidos.postgres.test.mjs)

| Caso | HTTP | Estado comprobado en PostgreSQL |
| --- | --- | --- |
| Pedido válido con Manta y Cesto | `201` con `Location` | Un pedido del comprador autenticado, dos detalles de una unidad y ambos stocks en cero. |
| Cantidad cero | `400 DATOS_INVALIDOS` | Cero pedidos y detalles. Los tres stocks siguieron en uno. |
| Producto de otra cooperativa | `404 PRODUCTO_NO_ENCONTRADO` | La cabecera se revirtió, sin detalles ni cambios de stock. |
| Stock insuficiente en una de las líneas | `409 STOCK_INSUFICIENTE` | Cero pedidos y detalles. Los tres stocks siguieron en uno. |
| Restricción forzada al descontar el segundo producto | `500 ERROR_INTERNO` | Se revirtieron el primer descuento, la cabecera y los detalles. |
| Dos compras simultáneas por la última unidad | `201` y `409 STOCK_INSUFICIENTE` | Se observaron dos transacciones bloqueadas antes de liberar la fila. Quedaron un pedido, un detalle y stock cero para ese producto. |
| Dos envíos simultáneos con la misma clave y reintento con cantidad distinta | `201` y `200` con el mismo pedido. El cambio dio `409 CLAVE_CONFIRMACION_REUTILIZADA`. | Un pedido, un detalle y un único descuento. |

| Verificación | Resultado |
| --- | --- |
| Suite de integración ejecutada por separado | 7 aprobadas en PostgreSQL real. |
| Suite completa de API | 68 aprobadas, incluidas las 7 de PostgreSQL real. |
| Suite completa de web | 11 aprobadas. |
| `npm.cmd run typecheck` en `api/` y `web/` | Ambos chequeos sin errores. |

Para repetir la integración desde `api/` en este equipo, cargá la credencial cifrada y ejecutá Vitest en la misma sesión de PowerShell.

```powershell
$base = Join-Path $env:LOCALAPPDATA 'FeriaAndina\postgres-m4'
$cifrada = (Get-Content -Raw -LiteralPath (Join-Path $base 'credencial.dpapi')).Trim()
$credencial = [pscredential]::new('feria_m4', (ConvertTo-SecureString -String $cifrada))
$env:DATABASE_URL_PRUEBAS_PEDIDOS = 'postgresql://feria_m4:' + [Uri]::EscapeDataString($credencial.GetNetworkCredential().Password) + '@127.0.0.1:55432/feria_andina_m4_pruebas'
npm.cmd test -- post-pedidos.postgres.test.mjs --reporter=verbose
```

Si apagaste PostgreSQL, iniciá primero la instancia local desde esa misma sesión, con `$base` definido.

```powershell
& (Join-Path $base 'pgsql\bin\pg_ctl.exe') -D (Join-Path $base 'datos') -l (Join-Path $base 'postgres.log') -w start
```

## Cobertura del Paso 1

API y web usaban Vitest `5.1.2`. Se agregó `@vitest/coverage-v8` `5.1.2` como única dependencia directa nueva de desarrollo en ambos componentes. El cálculo incluye las fuentes ejecutables de la API y de `web/src/`, también los módulos que los tests no importan.

| Componente | Líneas | Funciones | Ramas | Sentencias |
| --- | ---: | ---: | ---: | ---: |
| API | 90,38 % (188/208) | 94,44 % (34/36) | 89,92 % (125/139) | 90,52 % (191/211) |
| Web | 16,66 % (12/72) | 8,69 % (2/23) | 16,12 % (15/93) | 15,78 % (12/76) |

Las corridas con cobertura aprobaron 68 pruebas en API, incluidas las 7 de PostgreSQL real, y 11 en web. No hubo omisiones y `npm.cmd run typecheck` terminó sin errores en los dos componentes.

La API cubre la confirmación, el control de stock y las reversiones habituales. Quedan huecos en el arranque del servidor y en fallas excepcionales de la transacción. En web, el cálculo del carrito y la tarjeta alcanzaron cobertura completa, mientras que la carga, la paginación y el manejo de errores del catálogo todavía necesitan pruebas. [Evidencia por archivo y comandos](evidencias/cobertura-m4.md)

## Paso 2 · Nombre de la consulta de pedidos

`leerPedido` ocultaba los dos criterios de búsqueda que limitan un reintento a su comprador. Renombré la función privada a `leerPedidoPorCompradorYClave` y actualicé su única llamada. El diff de código contiene solo esas dos sustituciones. [Consulta de pedidos](../api/confirmar-pedido.ts#L88)

Antes y después del cambio, Vitest aprobó 68 pruebas de API, incluidas 7 con PostgreSQL real, y 11 de web. Los 79 casos se ejecutaron sin omisiones y con los mismos tests. Tras el refactor, `npm.cmd run typecheck` terminó sin errores en ambos componentes.

## Paso 2 · Comparación de precios en pedidos

| Problema identificado | Decisión y motivo |
| --- | --- |
| Nombre impreciso de `leerPedido` | Renombrada a `leerPedidoPorCompradorYClave` en `f1c1026`. El nombre explicita los dos filtros de la consulta que resuelve el reintento. |
| Comparación de precios repetida | Extraída en `b6712e1` a la función privada `preciosEquivalentes`, que reutiliza `normalizarPrecio`. La confirmación y el reintento comparten la misma regla de equivalencia decimal. |
| `agregarProductos` mezcla bloqueo, validación y escritura | Postergado para un refactor dedicado. Extraer la preparación de líneas exige cuidar el orden de las validaciones, los bloqueos y la reversión de la transacción. |
| `confirmar-pedido.ts` toma `PoolConsultaPostgres` del módulo de catálogo | Postergado porque mover ese tipo también afecta al catálogo y a la app. Separarlo en otro cambio permite verificar esa compatibilidad por su cuenta. |

Antes y después del segundo refactor pasaron los 79 tests sin omisiones. La API aprobó 68, incluidos 7 con PostgreSQL real, y la web aprobó 11. TypeScript pasó en ambos componentes en las dos verificaciones. El diff de código se limita a la función privada y sus dos usos. [Comparación de precios](../api/confirmar-pedido.ts#L66)

## Paso 3 · Revisión del PR del Módulo 3

La revisión se hizo sobre el diff original de `feature/catalogo-m3` (`222bc3a`) contra su base `main` (`e9031a9`), con el `AGENTS.md` de ese PR. [PR #1 de Feria Andina](https://github.com/EquiverN/Feria-Andina/pull/1)

### Observaciones de la IA y veredictos del autor

1. **Correcto.** El total y los productos de la página pueden quedar desincronizados. El conteo y la selección se ejecutan en consultas separadas. Si otro proceso cambia el catálogo entre ambas, la respuesta puede incluir productos que el total todavía no cuenta. [api/get-productos.ts, líneas 119–130](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/api/get-productos.ts#L119-L130)
2. **Correcto.** Un error en la segunda página impide volver a la anterior. Cuando la carga queda en estado de error, ambos botones de paginación se deshabilitan. Si el error persiste, la navegación queda limitada a reintentar la página que falla. [web/src/catalogo/Catalogo.tsx, líneas 66–81](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/web/src/catalogo/Catalogo.tsx#L66-L81)
3. **Discutible.** La falta de tiempos de espera explícitos en la conexión y las consultas a PostgreSQL representa un riesgo de disponibilidad. Una operación pendiente puede dejar el catálogo cargando. Antes de proponer un cambio, queda por definir una política de tiempos de espera para el proyecto. [api/servidor.ts, línea 4](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/api/servidor.ts#L4) · [api/get-productos.ts, línea 105](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/api/get-productos.ts#L105)
4. **Correcto.** La web debería verificar que la página recibida coincida con la solicitada. Hoy valida que el número de página sea un entero positivo, por lo que puede mostrar productos de la página 1 bajo el rótulo de la página 2 si recibe una respuesta desfasada. [web/src/catalogo/catalogoSlice.ts, líneas 44–50](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/web/src/catalogo/catalogoSlice.ts#L44-L50) · [Consumo de la respuesta, líneas 76–79](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/web/src/catalogo/catalogoSlice.ts#L76-L79)
5. **Correcto.** Las pruebas con un pool simulado verifican las consultas enviadas y las respuestas HTTP. Queda por comprobar en PostgreSQL real que esas consultas filtren por cooperativa y por producto activo, mantengan el orden y devuelvan las páginas esperadas. [api/get-productos.test.mjs, líneas 15–31](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/api/get-productos.test.mjs#L15-L31)

### Observación adicional de la revisión asistida

El test de paginación inválida solo prueba `pagina=0`. Conviene agregar casos parametrizados con un negativo (`-1`), un decimal (`1.5`) y un valor de texto (`texto`). Cada caso debería devolver `400 DATOS_INVALIDOS` para `pagina` y verificar que no se hizo ninguna consulta a la base de datos. Esto ayuda a detectar regresiones en la validación. [api/get-productos.test.mjs, líneas 89–100](https://github.com/EquiverN/Feria-Andina/blob/222bc3adc6ade3eced494a32268f9182666b044b/api/get-productos.test.mjs#L89-L100)

La observación se identificó durante la revisión asistida y fue validada por el autor del PR.

## Paso 4 · Corrección del arranque de la API

La prueba de regresión ejecuta `npm start` en un puerto de prueba y consulta la API por HTTP. Antes de la corrección falló con código de salida `1`. Node `26.13.1` informó `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` en el constructor de `RechazoPedido` (`api/confirmar-pedido.ts:52` en la versión anterior). `npm start` llama directamente a `node servidor.ts`, que solo elimina tipos y no transforma las propiedades declaradas como parámetros. [Prueba de arranque](../api/arranque.test.mjs)

La corrección declara `estado`, `codigo` y `detalles` como campos y los asigna explícitamente después de `super(mensaje)`. La prueba aislada pasó con el mismo comando de arranque. La ruta de pedidos respondió `401 AUTENTICACION_REQUERIDA` sin sesión. [Constructor corregido](../api/confirmar-pedido.ts#L50)

La suite completa aprobó 69 pruebas de API, incluidas 7 con PostgreSQL real y la nueva de arranque, y 11 de web. Pasaron las 79 pruebas existentes y la regresión nueva, sin omisiones. `npm.cmd run typecheck` pasó en API y web. La API también pasó el chequeo adicional con `--erasableSyntaxOnly`.

## Paso 4 · Tiempos de espera de PostgreSQL y revisión de seguridad

### Diagnóstico de seguridad

El 4 de diciembre de 2026, `npm audit --json --package-lock-only` terminó con código `0` en API y web. El registro de npm informó cero vulnerabilidades conocidas en cada componente, con cero en todas las gravedades. Esta comprobación corresponde a las dependencias registradas en los archivos de bloqueo y a OWASP A03:2025. [OWASP Top 10:2025](https://top10.owasp.org/2025/)

La búsqueda de secretos examinó los archivos locales y los 21 commits alcanzables desde las referencias y el reflog en el diagnóstico original (`10cb541`). No encontró archivos `.env` ni credenciales reales. La única coincidencia que requirió revisión era un identificador de idempotencia de una prueba. La comprobación de Git confirmó que los patrones de exclusión se aplican en la raíz, la API y la web. La credencial de PostgreSQL de prueba se conserva cifrada con DPAPI fuera del repositorio. [Reglas de Git](../.gitignore#L2) · [Prueba con identificador de idempotencia](../api/post-pedidos.test.mjs#L9)

| Hallazgo | Gravedad y categoría | Resultado |
| --- | --- | --- |
| El pool y las sentencias podían esperar sin un límite explícito. | Media · A10:2025 | Corregido en el arranque de la API y comprobado con PostgreSQL real. |
| El constructor de `RechazoPedido` impedía iniciar la API. | Alta · A10:2025 | Corregido en `8b76700`. La prueba de arranque sigue pasando. |
| El catálogo devuelve un `500` genérico sin registrar el fallo de la consulta. | Media · A09:2025 | Pendiente. Si PostgreSQL falla, la API protege los detalles frente al cliente, pero falta un evento que permita diagnosticar el incidente. [Manejo del error](../api/get-productos.ts#L144) |
| El conteo y la página del catálogo se consultan por separado. | Baja · A06:2025 | Pendiente. Un cambio entre consultas puede producir un total que no coincide con los productos recibidos. [Consultas del catálogo](../api/get-productos.ts#L119) |
| Falta conectar el proveedor de autenticación de producción. | Pendiente de integración · A07:2025 | La aplicación rechaza la confirmación con `401` sin autenticación. Los tests inyectan una identidad solo en su entorno. [Control de acceso](../api/post-pedidos.ts#L19) |

Las pruebas existentes verifican que un rol no autorizado recibe `403` sin acceder a datos, que se revierten los pedidos con productos de otra cooperativa y que las entradas inválidas se rechazan antes de consultar. La revisión comprobó que las consultas de catálogo y pedidos enlazan los valores del usuario como parámetros. [Pruebas de la ruta](../api/post-pedidos.test.mjs) · [Pruebas con PostgreSQL](../api/post-pedidos.postgres.test.mjs)

### Corrección y evidencia de regresión

El pool configura `connectionTimeoutMillis` con `PG_CONNECTION_TIMEOUT_MS` y `statement_timeout` con `PG_STATEMENT_TIMEOUT_MS`. El primero usa **2.000 ms** por defecto para acotar la espera por una conexión del pool o el establecimiento de una conexión nueva con una base cercana. El segundo usa **5.000 ms** por defecto por sentencia, con margen para la paginación, las escrituras y esperas breves por bloqueos. Ambos aceptan enteros positivos en milisegundos. Son plazos para operaciones individuales y una transacción puede ejecutar varias sentencias. [Configuración del servidor](../api/servidor.ts#L4) · [OWASP A10:2025](https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/) · [Configuración del pool](https://node-postgres.com/apis/pool) · [Configuración del cliente](https://node-postgres.com/apis/client#new-client)

La regresión usa Supertest, el pool del servidor y PostgreSQL 18.7 en un esquema aislado de la base local de pruebas. La consulta de cooperativa tarda al menos 650 ms en ese esquema y el límite solicitado es 150 ms. El esquema se elimina al terminar. [Prueba de regresión](../api/tiempos-postgres.test.mjs)

| Corrida | Resultado observado |
| --- | --- |
| Antes de corregir · `npm.cmd test -- tiempos-postgres.test.mjs --reporter=verbose` | 1 prueba falló, código de salida `1`. La API devolvió `200` en **675 ms** y la prueba esperaba `500`. |
| Después · mismo comando y misma base | 1 prueba aprobada, código de salida `0`. PostgreSQL canceló la sentencia con `57014`. La respuesta HTTP fue `500 ERROR_INTERNO` con el mensaje genérico del catálogo, sin detalles de PostgreSQL. El pool quedó sin solicitudes en espera y todas sus conexiones restantes estaban ociosas. Al quitar la demora de la consulta, la solicitud siguiente respondió `200` con una página vacía. El test también comprobó `150ms` en la sesión de PostgreSQL y `1200` ms como límite de conexión del pool de prueba. |
| Suite completa · `npm.cmd test -- --reporter=verbose` | **81 aprobadas** sin omisiones. API aprobó 70, incluidas 8 con PostgreSQL real y el arranque por `npm start`. Web aprobó 11. |
| Integración de pedidos con `statement_timeout=5000` en la conexión de prueba | **7 aprobadas**. Se comprobaron los datos persistidos, los descuentos de stock, la reversión, la disputa por la última unidad y el reintento idempotente. |
| TypeScript | `npm.cmd run typecheck` pasó en API y web. La API también pasó `npm.cmd run typecheck -- --erasableSyntaxOnly`. |

## Cierre del Módulo 4 · Verificación final

El 4 de diciembre de 2026 revisé los siete commits de `feature/calidad-m4` desde la base del Módulo 3 (`222bc3a`) hasta `22309bb`. La verificación usa los requisitos de cierre indicados por el autor. La cobertura del Paso 1 corresponde a 79 pruebas y la del cierre a 81, con los mismos criterios de inclusión de fuentes. [Comparación y evidencia de cobertura](evidencias/cobertura-m4.md#medición-final)

| Verificación | Resultado final |
| --- | --- |
| API | 70 pruebas aprobadas, incluidas las 7 pruebas de transacciones de pedidos y la regresión de tiempos de espera con PostgreSQL 18.7 real. |
| Web | 11 pruebas aprobadas. Las suites sumaron 81 tests sin omisiones. |
| Arranque | La prueba ejecutó `npm start` con Node 26.13.1 y obtuvo `401 AUTENTICACION_REQUERIDA` por HTTP al confirmar sin sesión. |
| TypeScript | `npm.cmd run typecheck` pasó en API y web. La API también pasó con `--erasableSyntaxOnly`. |
| Base local exclusiva | Después de las pruebas quedaron cero esquemas temporales del módulo, cero pedidos y cero productos en las tablas públicas de la base de pruebas. |
| Dependencias | La repetición de `npm audit --json --package-lock-only` dio código `0` y cero vulnerabilidades conocidas tanto en API como en web. |
| Secretos y Git | Revisión de 54 archivos rastreados o no ignorados y de 23 commits alcanzables desde las referencias y el reflog. No se encontraron archivos `.env` versionados ni credenciales reales en la revisión. Las coincidencias de texto eran versiones de paquetes o datos de idempotencia de ejemplo y de prueba. Se comprobó que la única imagen del historial coincide con la revisada en el diagnóstico anterior. Los reportes generados quedaron en carpetas ignoradas por Git. |

### Limitaciones pendientes

- **Autenticación de producción.** Falta conectar un proveedor real que valide el token, su vigencia y el rol y devuelva la identidad del comprador. `npm start` monta el catálogo y deja la confirmación de pedidos cerrada con `401`. Los casos exitosos usan una identidad inyectada por los tests. La migración de usuarios y el servicio transaccional ya existen. [Arranque](../api/servidor.ts) · [Contrato de autenticación de la ruta](../api/post-pedidos.ts#L12)
- **Casos de pedidos.** Siguen postergadas las compras separadas para dos cooperativas y las compras simultáneas con stock suficiente. El caso de otra cooperativa ya se comprobó en PostgreSQL. La cooperativa inexistente, el producto inactivo y el cambio de precio se probaron con un pool simulado y quedan pendientes en PostgreSQL real. [Tests de ruta](../api/post-pedidos.test.mjs#L151) · [Integración real](../api/post-pedidos.postgres.test.mjs#L93)
- **Cobertura y catálogo.** La web todavía tiene 0 % de líneas en la pantalla del catálogo y su estado Redux. Quedan pendientes las observaciones sobre consistencia de la paginación, recuperación ante errores y pruebas del catálogo contra PostgreSQL real, además del registro de errores en la API de catálogo. [Evidencia de cobertura](evidencias/cobertura-m4.md#medición-final) · [Revisión del PR](#paso-3--revisión-del-pr-del-módulo-3)
