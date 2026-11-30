# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada

GitHub Copilot en Visual Studio Code y ChatGPT como apoyo para elaborar y revisar los prompts.

## Cadena de prompts

### Paso 1 · Modelo de datos

**Prompt utilizado (reconstrucción, no transcripción literal)**

> Actuá como desarrollador backend de Feria Andina. Revisá AGENTS.md y proponé un modelo de datos en PostgreSQL para cooperativas, usuarios, productos, pedidos y detalles de pedidos.
>
> Definí los atributos, claves primarias, claves foráneas y relaciones entre las tablas.
>
> Tené en cuenta que cada pedido pertenece a una sola cooperativa, que se debe controlar el stock y conservar los precios de los productos al confirmar la compra.
>
> Documentá la propuesta en docs/api-pedidos.md.

**Qué revisamos**

- Revisamos las cinco tablas, sus relaciones, el manejo del stock y los estados de los pedidos.

**Qué corregimos y por qué**

Mejoramos el primer prompt porque necesitaba especificar las tablas, los atributos, las claves y las restricciones del negocio. Así evitamos que la IA tomara decisiones sin suficiente contexto.

### Paso 2 · Contrato de endpoints

**Prompt utilizado (reconstrucción, no transcripción literal)**

> Utilizando el modelo de datos aprobado en docs/api-pedidos.md, diseñá el contrato REST de Feria Andina.
>
> Definí los métodos HTTP, rutas, datos de entrada, respuestas exitosas, permisos y códigos de error.
>
> Incluí la creación y consulta de pedidos, los cambios de estado y el error 409 cuando no haya stock suficiente.
>
> Respetá las funcionalidades del MVP y documentá el contrato en docs/api-pedidos.md.

**Qué revisamos**

- Revisamos los 13 endpoints generados, sus permisos y los códigos HTTP 400, 404 y 409.
- También comprobamos que la confirmación del pedido contemple la reversión de la transacción si falla algún producto.

**Qué corregimos y por qué**

El resultado inicial fue satisfactorio. Identificamos que el prompt podía ser más específico respecto al formato JSON, los permisos y las validaciones. Estas precisiones se trabajaron posteriormente en el cuarto paso de la cadena.

### Paso 3 · Estructura en Express

**Prompt utilizado**

> Actuá como desarrollador backend de Feria Andina con experiencia en Node.js, Express y TypeScript.
>
> Leé AGENTS.md y docs/api-pedidos.md, donde ya tenemos el modelo de datos y el contrato de la API.
>
> Revisá también la estructura actual de la carpeta api/.
>
> Proponé una estructura de carpetas para organizar las rutas, controladores, servicios y validaciones de la API.
>
> Explicá brevemente qué responsabilidad tiene cada carpeta y cómo se relacionan entre sí.
>
> La estructura debe respetar el modelo de datos, los endpoints aprobados y las convenciones del proyecto.
>
> Mantené una estructura sencilla, adecuada para el MVP.
>
> No agregues dependencias, no crees carpetas del backend y no modifiques el código existente.
>
> Agregá la propuesta en una nueva sección llamada "Estructura de la API en Express" dentro de docs/api-pedidos.md, sin modificar las secciones anteriores.
>
> Mostrame la estructura propuesta y explicá las decisiones tomadas.
>
> No hagas commits ni push.

**Qué revisamos**

- Leímos `AGENTS.md`, el modelo y el contrato de `docs/api-pedidos.md`, y la estructura existente de `api/`.
- Vimos que el código de pedidos estaba en módulos de la raíz, sin esas carpetas separadas.
- Comparamos esa situación con una organización por rutas, controladores, servicios y validaciones.

**Qué corregimos y por qué**

- Propusimos una estructura sencilla para el MVP y dejamos las consultas parametrizadas dentro de los servicios, sin una capa de repositorios.
- Detectamos que la sección de Express no estaba guardada en el documento. Antes de continuar, lo señalamos y decidimos reincorporarla para conservar la propuesta acordada.

### Paso 4 · Validaciones y errores

**Prompt utilizado**

> Actuá como desarrollador backend de Feria Andina.
>
> Leé AGENTS.md y docs/api-pedidos.md, donde ya tenemos el modelo de datos, el contrato REST y la estructura en Express.
>
> Necesito definir las validaciones y los errores de cada endpoint del contrato.
>
> Para cada endpoint indicá:
> - Qué datos se deben validar.
> - Qué roles tienen permiso.
> - Qué reglas del negocio se deben cumplir.
> - Qué código HTTP devuelve si ocurre un error.
> - En qué capa se realiza cada validación.
>
> Diferenciá las validaciones de entrada de las reglas del negocio que se comprueban en los servicios.
>
> Tené en cuenta los pedidos vacíos, cantidades inválidas, productos inexistentes, falta de stock, pedidos de distintas cooperativas, permisos y cambios de estado incorrectos.
>
> Incluí las validaciones compartidas de UUID y paginación, y explicá cuándo corresponde revertir una transacción.
>
> Respetá los códigos y formatos de error del contrato aprobado. Si encontrás inconsistencias, informalas sin modificar las decisiones anteriores.
>
> Agregá una sección llamada "Validaciones y manejo de errores" al final de docs/api-pedidos.md.
>
> Usá tablas Markdown y explicaciones breves.
>
> No implementes código, no agregues dependencias, no modifiques otros archivos y no hagas commits ni push.

**Qué revisamos**

- Revisamos los campos y formatos de entrada, los roles y el alcance de cada endpoint.
- Separamos las validaciones de forma en `validations/`, la autenticación y los permisos en middleware, y las reglas de negocio que consultan datos en servicios.
- Incluimos pedidos vacíos, cantidades inválidas, productos inexistentes, falta de stock, pedidos de distintas cooperativas y transiciones de estado incorrectas.
- Revisamos cuándo una operación debe revertir su transacción para no guardar un pedido parcial ni descontar stock incompleto.

**Qué corregimos y por qué**

- Aclaramos que `pagina` y `limite` deben ser enteros positivos, con valores predeterminados `1` y `20`, y un máximo de `100` para `limite`.
- Aclaramos que `PATCH /productos` requiere al menos un campo permitido y devuelve `400 DATOS_INVALIDOS` si contiene campos desconocidos o valores inválidos, conservando las reglas de los campos existentes.
- Incorporamos `409 LIMITE_STOCK` a la tabla de errores de `PATCH /productos`, porque el contrato ya lo mencionaba como respuesta al exceder el máximo del campo entero.

## Una decisión que tomó el equipo (y no la IA)

Una decisión que el equipo puede confirmar es que cada pedido pertenece a una sola cooperativa. Esta regla ya figura en el modelo de datos del MVP: si el carrito tiene productos de distintos catálogos, se confirma un pedido por cooperativa. La IA la retomó para la bitácora, pero no la decidió.

## Qué skill usaría más y por qué

Usaría **debug-error** porque propone partir del stack trace y crear primero un test que reproduzca el problema. Así podemos comprobar la causa antes de corregirla y verificar que no vuelva a aparecer. Para esta entrega, verificamos los nueve tests del frontend y todos pasaron.
