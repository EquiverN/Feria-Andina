# Feria Andina · Propuesta de modelo de datos para pedidos

El modelo usa PostgreSQL para publicar catálogos por cooperativa, confirmar pedidos con control de stock y consultar ventas por producto y por mes. Manos de la Quebrada puede operar como la primera cooperativa con el mismo esquema que usarán las siguientes.

## Decisiones del MVP

- Cada cuenta tiene un rol. Una cuenta `cooperativa` pertenece a una sola cooperativa y cada cooperativa puede tener varias cuentas operadoras. Una cuenta `comprador` puede comprar en cualquier catálogo publicado.
- Cada pedido corresponde a una cooperativa. Si un comprador elige productos de distintos catálogos, confirma un pedido por cooperativa. El carrito vive en la aplicación hasta la confirmación y el stock se descuenta al confirmar.
- Las cantidades se expresan en unidades enteras y los importes en pesos argentinos (ARS). El MVP registra entregas y calcula ventas a partir de ellas. El precio aplicado es el precio vigente que el comprador acepta al confirmar.

## Cómo se relacionan las tablas

Una cooperativa puede tener varias cuentas operadoras, publicar muchos productos y recibir muchos pedidos. Cada producto pertenece a una sola cooperativa. Un comprador puede hacer varios pedidos y cada pedido identifica tanto al comprador que lo confirmó como a la cooperativa que lo prepara y entrega.

`pedido` guarda los datos comunes a toda la compra, como su estado y sus fechas. `pedido_detalle` guarda los ítems. Un pedido tiene uno o más ítems y un producto puede aparecer en muchos pedidos. Por ejemplo, si Ana compra dos mantas y un cuenco de Manos de la Quebrada, se registra un pedido con dos ítems, uno con cantidad dos y otro con cantidad uno.

```mermaid
erDiagram
    COOPERATIVA o|--o{ USUARIO : agrupa
    COOPERATIVA ||--o{ PRODUCTO : publica
    COOPERATIVA ||--o{ PEDIDO : recibe
    USUARIO ||--o{ PEDIDO : confirma
    PEDIDO ||--|{ PEDIDO_DETALLE : contiene
    PRODUCTO ||--o{ PEDIDO_DETALLE : integra
```

## Atributos y reglas de cada tabla

| Tabla | Campos principales | Restricciones |
| --- | --- | --- |
| `cooperativa` | `id` UUID, `nombre` texto | `id` es la clave primaria. |
| `usuario` | `id` UUID, `email` texto, `clave_hash` texto, `rol` texto, `cooperativa_id` UUID opcional | `id` es la clave primaria. El correo normalizado a minúsculas y sin espacios en los extremos es único. `rol` admite `cooperativa` o `comprador`. Un `CHECK` exige `cooperativa_id` para el primer rol y exige `NULL` para el segundo. |
| `producto` | `id` UUID, `cooperativa_id` UUID, `nombre` texto, `descripcion` texto opcional, `precio` `numeric(12,2)`, `stock_disponible` entero, `activo` booleano | `id` es la clave primaria. El precio es finito y mayor o igual a cero. El stock es mayor o igual a cero. El alta establece `activo = true` y la baja lo pasa a `false`. |
| `pedido` | `id` UUID, `cooperativa_id` UUID, `comprador_id` UUID, `clave_confirmacion` UUID, `estado` texto, `confirmado_en`, `preparado_en` y `entregado_en` | `id` es la clave primaria. `comprador_id` referencia a `usuario`. La combinación `(comprador_id, clave_confirmacion)` es única. El estado inicial es `recibido`. `confirmado_en` es obligatorio y las otras dos fechas se completan según el estado. |
| `pedido_detalle` | `pedido_id` UUID, `producto_id` UUID, `cooperativa_id` UUID, `cantidad` entero, `nombre_producto` texto, `precio_unitario` `numeric(12,2)` | La clave primaria `(pedido_id, producto_id)` permite una línea por producto. La cantidad es mayor a cero. El precio unitario es finito y mayor o igual a cero. El nombre y el precio se copian del catálogo al confirmar. |

Los campos son obligatorios salvo los marcados como opcionales o dependientes del estado. Los nombres requeridos deben contener texto. Las fechas se guardan como `timestamptz` y las claves foráneas de `cooperativa_id` en `usuario`, `producto` y `pedido` apuntan a `cooperativa.id`.

En `pedido_detalle`, las claves foráneas compuestas `(cooperativa_id, pedido_id)` y `(cooperativa_id, producto_id)` apuntan a `(cooperativa_id, id)` en `pedido` y `producto`, respectivamente. Cada tabla referenciada declara esa combinación como `UNIQUE`. Así PostgreSQL impide que una línea vincule un pedido con un producto de otra cooperativa. Las referencias a pedidos y productos históricos se protegen contra borrado físico.

## Por qué este modelo encaja con el MVP

- Separar el pedido de sus ítems permite guardar una sola vez quién compró, qué cooperativa lo atiende y en qué estado está. Cada ítem conserva el nombre, el precio unitario y la cantidad confirmados, incluso si después cambia el catálogo.
- Guardar el stock disponible en el producto le da a la cooperativa un saldo único para consultar y ajustar. La confirmación guarda el pedido y descuenta las unidades en la misma transacción, de modo que ambas operaciones se completan juntas.
- Los mismos ítems sirven para calcular el total del pedido y alimentar el panel. El total se obtiene con `SUM(cantidad * precio_unitario)` usando aritmética decimal. Las ventas se calculan a partir de los pedidos entregados, así que el MVP puede usar estas cinco tablas.

## Confirmación y stock

1. El backend identifica al comprador con la sesión. Recibe la cooperativa, una clave de confirmación generada por el cliente y los productos con cantidades y precios unitarios esperados. Valida que haya al menos una línea, que las cantidades sean enteros positivos y que cada producto aparezca una sola vez. Los precios esperados se validan como importes decimales de hasta dos posiciones.
2. En una transacción con aislamiento `READ COMMITTED`, intenta insertar el `pedido` con estado `recibido` usando `ON CONFLICT (comprador_id, clave_confirmacion) DO NOTHING`. Si la clave ya corresponde a un pedido de ese comprador, lee ese pedido en una consulta posterior. Lo devuelve cuando coinciden la cooperativa, los productos, las cantidades y los precios esperados, sin importar el orden de las líneas. Si el contenido difiere, devuelve un conflicto. El cliente conserva la clave cuando reintenta la misma confirmación.
3. Para un pedido nuevo, bloquea las filas de los productos de la cooperativa con `SELECT … FOR UPDATE` en orden de `producto.id`. Verifica que todos existan, estén activos, alcancen las unidades y que los precios esperados coincidan con los vigentes. Si cambió un precio, el comprador vuelve a revisar el carrito antes de confirmar. Si falla cualquier validación, se revierte la transacción completa.
4. Inserta todas las líneas con los datos leídos del catálogo, descuenta sus cantidades de `stock_disponible` y confirma la transacción. Dos confirmaciones concurrentes por la última unidad se serializan sobre la fila del producto. El ABM también ajusta el stock dentro de una transacción, mediante sumas o restas sobre la cantidad vigente, y aplica la misma restricción de stock mínimo.

## Estados, acceso y trazabilidad

| Estado | Cómo se alcanza | Fechas registradas |
| --- | --- | --- |
| `recibido` | El comprador confirma el pedido. | `confirmado_en` |
| `preparado` | Una cuenta de la cooperativa prepara un pedido `recibido`. | `confirmado_en`, `preparado_en` |
| `entregado` | Una cuenta de la cooperativa entrega un pedido `preparado`. | `confirmado_en`, `preparado_en`, `entregado_en` |

Un `CHECK` en PostgreSQL exige la combinación de fechas de cada estado y su orden cronológico. El backend cambia el estado y registra su fecha en un solo `UPDATE` condicionado por `id`, `cooperativa_id` y el estado de origen. Esto impide saltos de estado y evita que dos actualizaciones concurrentes reescriban una fecha. `entregado` es el estado final del MVP.

La API obtiene el rol y la cooperativa de la cuenta autenticada. El comprador confirma pedidos y consulta los que tienen su `comprador_id`. Una cuenta de cooperativa administra sus productos y consulta, prepara o entrega los pedidos de su `cooperativa_id`. El catálogo público muestra productos activos. Para el login, `clave_hash` guarda el hash de la contraseña y queda fuera de las respuestas de la API.

## Panel de ventas

Una venta se contabiliza cuando el pedido pasa a `entregado`. El mes se calcula a partir de `entregado_en` en la zona horaria `America/Argentina/Jujuy`. Por ejemplo, un pedido confirmado en noviembre y entregado en diciembre figura en diciembre. El importe vendido se calcula con el precio guardado en cada línea. El agrupamiento por `producto_id` mantiene juntas las ventas de un producto aunque cambie de nombre.

La consulta devuelve unidades e importe para una cooperativa (`$1`), agrupados por mes y producto. `$2` es el primer día del rango y `$3` el primer día posterior al rango, ambos como fechas locales. Para ver el total mensual, se agrupa solo por mes. Para ver qué productos se vendieron más en todo el período, se agrupa solo por producto y se ordena por unidades vendidas de mayor a menor.

```sql
SELECT
    date_trunc('month', p.entregado_en AT TIME ZONE 'America/Argentina/Jujuy')::date AS mes,
    d.producto_id,
    SUM(d.cantidad) AS unidades_vendidas,
    SUM(d.cantidad * d.precio_unitario) AS importe_vendido
FROM pedido AS p
JOIN pedido_detalle AS d ON d.pedido_id = p.id
WHERE p.cooperativa_id = $1
  AND p.estado = 'entregado'
  AND p.entregado_en >= ($2::date::timestamp AT TIME ZONE 'America/Argentina/Jujuy')
  AND p.entregado_en <  ($3::date::timestamp AT TIME ZONE 'America/Argentina/Jujuy')
GROUP BY mes, d.producto_id
ORDER BY mes, d.producto_id;
```

Los índices iniciales propuestos son `pedido (comprador_id, confirmado_en)` para el historial del comprador, `pedido (cooperativa_id, estado, confirmado_en)` para la operación de la cooperativa y un índice parcial `pedido (cooperativa_id, entregado_en) WHERE estado = 'entregado'` para el panel. La clave primaria de `pedido_detalle` ya permite buscar las líneas por `pedido_id`.
 
## Validación en CI

Al implementar la propuesta, el pipeline puede ejecutar las migraciones en una instancia de PostgreSQL para pruebas y correr los casos de integración con Vitest. El README debería indicar cómo levantar esa instancia, aplicar las migraciones y ejecutar las pruebas localmente.

- Confirmar un pedido con varios productos y verificar las cantidades descontadas y el total. Si una línea falla por stock, baja de catálogo o cambio de precio, toda la operación se revierte.
- Lanzar dos confirmaciones simultáneas sobre la última unidad y comprobar que solo una tenga éxito. Reintentar una confirmación con la misma clave y comprobar que se devuelve el mismo pedido sin descontar stock otra vez. Con la misma clave y un contenido distinto, esperar un conflicto.
- Verificar que la base rechaza detalles de otra cooperativa y que la API rechaza pedidos ajenos y transiciones fuera de orden.
- Cambiar el precio y el nombre de un producto o darlo de baja, y verificar que el pedido confirmado conserva sus datos originales. Comprobar que solo los pedidos entregados afectan el panel y que una entrega cerca de medianoche se agrupa en el mes local correcto.

## Contrato de la API REST del MVP

Todas las rutas de esta sección empiezan con `/api/v1`. Los cuerpos de solicitud y respuesta usan JSON, salvo las respuestas `204`, que se devuelven sin cuerpo.

- Los identificadores son UUID. Las fechas y horas de los pedidos se devuelven en ISO 8601 con zona horaria UTC. Los campos `preparado_en` y `entregado_en` valen `null` hasta que ocurre cada transición.
- Los importes están en ARS. Las solicitudes envían el precio como cadena decimal sin signo, con hasta dos decimales y dentro del rango de `numeric(12,2)`. Las respuestas devuelven importes como cadenas de dos decimales, por ejemplo `"1250.00"`. Las cantidades se envían como números enteros.
- Las rutas privadas requieren `Authorization: Bearer <token_acceso>`. La cuenta autenticada determina el rol, el comprador y, para las cuentas operadoras, su cooperativa. Un token ausente, vencido o inválido da `401`. Un rol sin permiso para la operación da `403`. Un recurso fuera del alcance de una cuenta autorizada para esa operación da `404`.
- Los listados de cooperativas, productos y pedidos aceptan `pagina` y `limite` como enteros positivos, con valores predeterminados de `1` y `20`; `limite` tiene un máximo de `100`. Devuelven `{ "datos": [...], "pagina": 1, "limite": 20, "total": 0 }`, donde `total` cuenta los registros del filtro en todas las páginas. Una página sin resultados devuelve `datos: []`.
- Los campos de cada cuerpo son obligatorios salvo los indicados como opcionales. JSON malformado, campos desconocidos o valores que incumplen el contrato dan `400`.

### Inicio de sesión

| Método y ruta | Para qué sirve | Recibe | Devuelve |
| --- | --- | --- | --- |
| `POST /sesiones` | Inicia sesión con una cuenta existente de comprador o cooperativa. | JSON con `email` y `clave` como cadenas. El servidor normaliza el correo antes de buscar la cuenta. | `200` con `token_acceso`, `tipo_token` igual a `"Bearer"`, `expira_en_segundos` y `usuario` con `id`, `rol` y `cooperativa_id` (`null` para comprador). `401 CREDENCIALES_INVALIDAS` si la cuenta o la contraseña es incorrecta. |

El MVP parte de cuentas cargadas para ambos roles. La respuesta permite que la aplicación sepa qué vistas habilitar para la cuenta.

### Catálogo y administración de productos

Cada `Producto` devuelve `id`, `cooperativa_id`, `nombre`, `descripcion` (cadena o `null`), `precio`, `stock_disponible` y `activo`. El catálogo público muestra productos activos, incluidos los que tienen stock cero, para que la aplicación pueda indicarlos como agotados.

| Método y ruta | Para qué sirve | Recibe | Devuelve |
| --- | --- | --- | --- |
| `GET /cooperativas` | Permite encontrar los catálogos disponibles. Es público. | Paginación opcional. | `200` con un listado de cooperativas con `id` y `nombre`. |
| `GET /cooperativas/{cooperativa_id}/productos` | Muestra el catálogo público de una cooperativa. | `cooperativa_id` en la ruta y paginación opcional. | `200` con un listado de `Producto`. Si la cooperativa no existe, `404 COOPERATIVA_NO_ENCONTRADA`. |
| `GET /productos` | Muestra el inventario de la cooperativa autenticada, con productos activos e inactivos. | Paginación opcional. | `200` con un listado de `Producto`. |
| `GET /productos/{producto_id}` | Permite a la cooperativa consultar un producto de su inventario. | `producto_id` en la ruta. | `200` con el `Producto` o `404 PRODUCTO_NO_ENCONTRADO`. |
| `POST /productos` | Agrega un producto activo al catálogo de la cooperativa autenticada. | JSON con `nombre` no vacío, `precio`, `stock_disponible` entero mayor o igual a cero y `descripcion` opcional, que admite `null`. | `201` con el `Producto` y `Location: /api/v1/productos/{producto_id}`. |
| `PATCH /productos/{producto_id}` | Edita el producto, ajusta su stock o cambia su disponibilidad en el catálogo. | `producto_id` en la ruta y un JSON con al menos uno de `nombre`, `descripcion`, `precio`, `activo` o `variacion_stock`. `nombre`, `descripcion` y `precio` siguen las reglas del alta; `activo` es booleano y `variacion_stock` es un entero distinto de cero. Los campos desconocidos o los valores inválidos dan `400 DATOS_INVALIDOS`. | `200` con el `Producto` actualizado, `404 PRODUCTO_NO_ENCONTRADO`, `409 STOCK_INSUFICIENTE` si se intentan retirar más unidades de las disponibles o `409 LIMITE_STOCK` si el ajuste supera el máximo admitido por el campo entero. |
| `DELETE /productos/{producto_id}` | Da de baja un producto del catálogo y conserva su historial. | `producto_id` en la ruta. | `204` si se desactiva o ya estaba inactivo, o `404 PRODUCTO_NO_ENCONTRADO`. |

Las rutas privadas de productos requieren el rol `cooperativa` y operan sobre el inventario de la cuenta. Al editar stock, `variacion_stock` suma o resta unidades del saldo vigente. Los listados de cooperativas y productos se ordenan por `nombre` e `id` ascendente.

| Estado y código | Cuándo se devuelve |
| --- | --- |
| `400 DATOS_INVALIDOS` | El `PATCH` no incluye ningún campo permitido, contiene campos desconocidos o algún valor incumple las reglas del alta o el tipo definido para el campo. |
| `404 PRODUCTO_NO_ENCONTRADO` | El producto no existe o no pertenece al inventario de la cooperativa autenticada. |
| `409 STOCK_INSUFICIENTE` | La variación de stock intenta retirar más unidades de las disponibles. |
| `409 LIMITE_STOCK` | La variación de stock supera el máximo admitido por el campo entero. |

### Confirmación y seguimiento de pedidos

Un `Pedido` devuelve `id`, `cooperativa_id`, `comprador_id`, `estado`, `confirmado_en`, `preparado_en`, `entregado_en`, `total` e `items`. Cada ítem devuelve `producto_id`, `nombre_producto`, `cantidad` y `precio_unitario`, con los valores del momento de la confirmación. Un resumen de pedido contiene los mismos campos salvo `items`.

| Método y ruta | Para qué sirve | Recibe | Devuelve |
| --- | --- | --- | --- |
| `POST /pedidos` | Confirma el carrito de un comprador para una cooperativa y descuenta el stock. | JSON con `cooperativa_id`, `clave_confirmacion` e `items`. Cada ítem contiene `producto_id`, `cantidad` entera positiva y `precio_unitario_esperado`. | `201` con el `Pedido` en estado `recibido` y `Location: /api/v1/pedidos/{pedido_id}`. `200` con el mismo pedido en su estado actual cuando se reintenta una confirmación ya registrada. Los errores de confirmación se detallan abajo. |
| `GET /pedidos` | Muestra al comprador sus pedidos y a la cooperativa los pedidos que recibió. | Paginación opcional y filtro opcional `estado`, que admite `recibido`, `preparado` o `entregado`. | `200` con un listado de resúmenes de pedido ordenados por `confirmado_en` de más reciente a más antiguo y por `id` ascendente en caso de empate. |
| `GET /pedidos/{pedido_id}` | Permite revisar un pedido y sus ítems. Acceden el comprador que lo confirmó y la cooperativa que lo recibió. | `pedido_id` en la ruta. | `200` con el `Pedido` o `404 PEDIDO_NO_ENCONTRADO`. |
| `PATCH /pedidos/{pedido_id}/estado` | Permite a la cooperativa avanzar un pedido de `recibido` a `preparado` y de `preparado` a `entregado`. | `pedido_id` en la ruta y un JSON con `estado` igual a `"preparado"` o `"entregado"`. | `200` con el `Pedido` actualizado. Si el pedido ya está en el estado solicitado, devuelve `200` con la fecha original. Devuelve `404 PEDIDO_NO_ENCONTRADO` para pedidos inaccesibles y `409 TRANSICION_INVALIDA` si el cambio salta un estado o retrocede. |

Ejemplo del cuerpo de `POST /pedidos`.

```json
{
  "cooperativa_id": "db791c97-12d5-4c9f-8336-71ce061fa471",
  "clave_confirmacion": "9178675b-7421-4367-b8e1-928a26f5ed28",
  "items": [
    {
      "producto_id": "ae17ec0a-8df7-446a-9a56-71af955a82fc",
      "cantidad": 2,
      "precio_unitario_esperado": "1250.00"
    }
  ]
}
```

`items` debe contener al menos una línea y cada producto puede aparecer una sola vez. El servidor toma el precio del catálogo después de comprobar que coincide con el esperado. La misma clave para el mismo comprador devuelve el pedido existente si coinciden la cooperativa, los productos, las cantidades y los precios esperados. El orden de los ítems y el formato equivalente de un importe, como `"1250"` y `"1250.00"`, se consideran iguales en el reintento.

| Estado y código | Cuándo se devuelve |
| --- | --- |
| `400 DATOS_INVALIDOS` | El carrito está vacío, repite un producto, contiene cantidades no positivas o presenta algún otro dato inválido. |
| `404 COOPERATIVA_NO_ENCONTRADA` | La cooperativa indicada no existe. |
| `404 PRODUCTO_NO_ENCONTRADO` | Algún producto indicado no existe en el catálogo de esa cooperativa. |
| `409 PRODUCTO_INACTIVO` | La cooperativa dio de baja un producto incluido en el pedido. |
| `409 STOCK_INSUFICIENTE` | El stock disponible de un producto es cero o menor que la cantidad solicitada. |
| `409 PRECIO_MODIFICADO` | El precio vigente difiere del esperado. El comprador puede revisar el carrito con el precio actualizado. |
| `409 CLAVE_CONFIRMACION_REUTILIZADA` | El comprador vuelve a usar la clave de un pedido registrado con datos distintos. |

Si falla una línea durante la confirmación, se revierte toda la operación. El pedido se guarda y el stock se descuenta únicamente cuando todas las líneas se confirman juntas.

### Ventas

| Método y ruta | Para qué sirve | Recibe | Devuelve |
| --- | --- | --- | --- |
| `GET /ventas` | Alimenta el panel de ventas de la cooperativa autenticada. | Parámetros de consulta `desde` y `hasta` en formato `AAAA-MM-DD` y `agrupar_por` con `producto`, `mes` o `mes_y_producto`. | `200` con `{ "moneda": "ARS", "datos": [...] }`. Cada fila incluye `unidades_vendidas` e `importe_vendido`, más `mes` (`AAAA-MM`) cuando se agrupa por mes y `producto_id` y `nombre_producto` cuando se agrupa por producto. `400 DATOS_INVALIDOS` si falta un parámetro o es inválido. |

`desde` incluye el primer día y `hasta` excluye el último límite. `desde` debe ser anterior a `hasta`. El rango se interpreta en la zona horaria `America/Argentina/Jujuy` y cuenta los pedidos entregados en esas fechas. El panel suma los precios históricos de los ítems y muestra el nombre actual del producto incluso si fue dado de baja. Las filas por mes se ordenan cronológicamente. Dentro de cada mes, o para todo el rango si se agrupa solo por producto, se ordenan por unidades vendidas de mayor a menor y luego por `producto_id` ascendente. Un rango sin ventas devuelve `datos: []`.

### Formato de errores

Los errores devuelven un objeto `error` con `codigo`, `mensaje` y `detalles` cuando hay información adicional. La aplicación decide cómo reaccionar según `codigo`. Las validaciones `400` pueden incluir el campo inválido en `detalles`. Los errores generales de acceso usan `AUTENTICACION_REQUERIDA` para `401` y `PERMISO_DENEGADO` para `403`. Un fallo interno inesperado devuelve `500 ERROR_INTERNO` con un mensaje genérico.

Ejemplo de respuesta `409 Conflict` al confirmar un pedido con un producto agotado.

```json
{
  "error": {
    "codigo": "STOCK_INSUFICIENTE",
    "mensaje": "No hay unidades suficientes para confirmar el pedido.",
    "detalles": {
      "producto_id": "ae17ec0a-8df7-446a-9a56-71af955a82fc",
      "cantidad_solicitada": 2,
      "stock_disponible": 0
    }
  }
}
```

## Estructura de la API en Express

Actualmente, `api/` mantiene sus módulos en la raíz: `post-pedidos.ts` registra y procesa la ruta HTTP de confirmación, mientras que `pedidos.ts` valida la solicitud y concentra la lógica de dominio y las consultas transaccionales. Para el MVP, se propone separar esas responsabilidades en pocas carpetas por capa, agrupando los archivos por recurso:

```text
api/
  routes/
    index.ts
    sesiones.routes.ts
    cooperativas.routes.ts
    productos.routes.ts
    pedidos.routes.ts
    ventas.routes.ts
  controllers/
    sesiones.controller.ts
    cooperativas.controller.ts
    productos.controller.ts
    pedidos.controller.ts
    ventas.controller.ts
  services/
    sesiones.service.ts
    cooperativas.service.ts
    productos.service.ts
    pedidos.service.ts
    ventas.service.ts
  validations/
    sesiones.validation.ts
    productos.validation.ts
    pedidos.validation.ts
    ventas.validation.ts
  middlewares/
    autenticacion.ts
    manejarErrores.ts
  app.ts
```

- **`routes/`** declara los métodos y caminos aprobados y los conecta con los middlewares y controladores. `index.ts` monta los routers bajo `/api/v1`. Los routers de `productos`, `pedidos` y `ventas` aplican autenticación donde el contrato la requiere; las rutas públicas, como `GET /cooperativas` y el catálogo público, no deben exigir sesión.
- **`controllers/`** adapta HTTP al dominio: toma parámetros, cuerpo y cuenta autenticada, invoca la validación y el servicio correspondiente, y construye la respuesta con el estado y encabezados definidos por el contrato. No contiene consultas SQL ni reglas de negocio.
- **`services/`** implementa las operaciones del modelo de datos y coordina PostgreSQL. `pedidos.service.ts` conserva junta la confirmación atómica, el control de stock, las transiciones de estado y las consultas de pedidos; `productos.service.ts` administra el catálogo y los ajustes de stock; `ventas.service.ts` calcula los informes desde pedidos entregados. Para mantener sencillo el MVP, estos servicios pueden ejecutar las consultas parametrizadas directamente, sin agregar una capa de repositorios.
- **`validations/`** valida y normaliza entradas externas antes de llamar a los servicios: cuerpos, parámetros de ruta y consulta, campos desconocidos, UUID, cantidades, precios y rangos de fechas, según las reglas de cada endpoint. No accede a la base de datos ni decide permisos.
- **`middlewares/`** contiene responsabilidades HTTP compartidas: `autenticacion.ts` identifica la cuenta y su rol para rutas privadas; `manejarErrores.ts` traduce errores conocidos al formato común del contrato y deriva los errores que Express deba procesar.
- **`app.ts`** configura Express y conecta la aplicación, los routers y las dependencias de infraestructura ya disponibles, como el pool de PostgreSQL y el verificador de tokens.

El flujo queda: **router → middleware de autenticación (si corresponde) → controlador → validación → servicio → PostgreSQL**. El resultado vuelve por el controlador en el formato del contrato; los errores se delegan al middleware común. Las responsabilidades de autorización y alcance se aplican según el endpoint: el servicio recibe la identidad autenticada y limita los datos al comprador o a la cooperativa que corresponda. En los pedidos, la transacción mantiene juntas la cabecera, los detalles y el descuento de stock.

La estructura cubre únicamente los endpoints aprobados de sesiones, cooperativas, productos, pedidos y ventas. Es una organización propuesta, no un cambio a la estructura actual; se puede adoptar gradualmente moviendo la lógica existente de pedidos cuando se implemente esta separación.

## Validaciones y manejo de errores

Las reglas de forma y tipo se comprueban en `validations/` antes de llamar a un servicio. La autenticación y el rol se comprueban en `middlewares/`; los servicios comprueban el estado real de los datos, el alcance sobre la cooperativa y las reglas de negocio que requieren acceso a PostgreSQL. El controlador entrega la respuesta y `manejarErrores.ts` conserva el formato común del contrato:

```json
{
  "error": {
    "codigo": "CODIGO",
    "mensaje": "Descripción del error.",
    "detalles": { "campo": "campo_invalido" }
  }
}
```

`detalles` se incluye cuando corresponde; los errores internos usan un mensaje genérico. Las respuestas `204` no llevan cuerpo.

### Validaciones compartidas

| Dato o condición | Capa y regla | Respuesta |
| --- | --- | --- |
| JSON de entrada | El parser rechaza JSON malformado; `validations/` comprueba objeto, campos obligatorios, tipos y campos desconocidos en los cuerpos. | `400 DATOS_INVALIDOS`; puede incluir `detalles.campo`. |
| UUID | `validations/` comprueba la sintaxis de UUID en parámetros de ruta y campos UUID del cuerpo (`cooperativa_id`, `clave_confirmacion`, `producto_id`). Un UUID válido se busca en el servicio; que el recurso no exista o esté fuera del alcance no es un error de formato. | UUID malformado: `400 DATOS_INVALIDOS`. Recurso ausente o fuera de alcance: `404` con el código específico del recurso. |
| `pagina` y `limite` | En listados, si se omiten se usan `1` y `20`. Si se envían, ambos deben ser enteros positivos y `limite` no puede superar `100`. | `400 DATOS_INVALIDOS` para un valor que no sea un entero positivo o para `limite` mayor que `100`. |
| Autenticación | `middlewares/autenticacion.ts` valida `Authorization: Bearer <token_acceso>` en rutas privadas y obtiene de la cuenta autenticada su identificador, rol y cooperativa. | `401 AUTENTICACION_REQUERIDA` ante token ausente, vencido o inválido. |
| Rol y alcance | El middleware rechaza roles sin permiso; el servicio limita la consulta o mutación al comprador o a la cooperativa autenticados. No se revela la existencia de recursos ajenos. | `403 PERMISO_DENEGADO` por rol no autorizado; `404` específico para un recurso fuera del alcance de una operación permitida. |

### Sesiones y consultas públicas

| Endpoint | Validaciones de entrada (`validations/`) | Permiso (`middlewares/`) | Reglas de negocio (`services/`) | Errores |
| --- | --- | --- | --- | --- |
| `POST /sesiones` | Cuerpo JSON con `email` y `clave` obligatorios como cadenas; rechazar campos desconocidos. | Público; no requiere token. | Normalizar el correo antes de buscar la cuenta y verificar la clave contra su hash. No exponer `clave_hash`. | `400 DATOS_INVALIDOS` por cuerpo inválido; `401 CREDENCIALES_INVALIDAS` si cuenta o clave no coinciden; `500 ERROR_INTERNO` ante fallo inesperado. |
| `GET /cooperativas` | Validar `pagina` y `limite` si se envían. | Público. | Listar cooperativas, ordenadas por `nombre` e `id`; una página vacía devuelve `datos: []`. | `400 DATOS_INVALIDOS` por paginación inválida; `500 ERROR_INTERNO` ante fallo inesperado. |
| `GET /cooperativas/{cooperativa_id}/productos` | Validar UUID de `cooperativa_id` y paginación. | Público. | Comprobar que exista la cooperativa; mostrar solo productos activos, incluso con stock cero, ordenados por `nombre` e `id`. | `400 DATOS_INVALIDOS`; `404 COOPERATIVA_NO_ENCONTRADA`; `500 ERROR_INTERNO`. |

### Productos

| Endpoint | Validaciones de entrada (`validations/`) | Permiso (`middlewares/`) | Reglas de negocio (`services/`) | Errores |
| --- | --- | --- | --- | --- |
| `GET /productos` | Validar paginación. | Cuenta autenticada con rol `cooperativa`. | Listar productos activos e inactivos únicamente de la cooperativa de la cuenta; ordenar por `nombre` e `id`. | `400 DATOS_INVALIDOS`; `401 AUTENTICACION_REQUERIDA`; `403 PERMISO_DENEGADO`; `500 ERROR_INTERNO`. |
| `GET /productos/{producto_id}` | Validar UUID de `producto_id`. | Rol `cooperativa`. | Buscar dentro del inventario de la cooperativa autenticada; un producto de otra cooperativa se trata como inaccesible. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 PRODUCTO_NO_ENCONTRADO`; `500 ERROR_INTERNO`. |
| `POST /productos` | Cuerpo con `nombre` no vacío, `precio`, `stock_disponible` y `descripcion` opcional (cadena o `null`); rechazar campos desconocidos. Validar precio decimal sin signo, de hasta dos decimales y dentro de `numeric(12,2)`, y stock entero mayor o igual a cero. | Rol `cooperativa`. | Tomar `cooperativa_id` de la cuenta, no del cuerpo; crear el producto activo. | `400 DATOS_INVALIDOS`; `401`; `403`; `500 ERROR_INTERNO`. Éxito: `201` y `Location` según contrato. |
| `PATCH /productos/{producto_id}` | Validar UUID y cuerpo con al menos uno de `nombre`, `descripcion`, `precio`, `activo` o `variacion_stock`; rechazar campos desconocidos. `nombre`, `descripcion` y `precio` siguen las reglas del alta; `activo` debe ser booleano y `variacion_stock`, entero distinto de cero. | Rol `cooperativa`. | Modificar solo el inventario propio. Aplicar la variación al stock vigente: no permitir stock negativo ni superar el máximo del entero; mantener el producto y su historial. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 PRODUCTO_NO_ENCONTRADO`; `409 STOCK_INSUFICIENTE` o `409 LIMITE_STOCK`; `500 ERROR_INTERNO`. Éxito: `200`. |
| `DELETE /productos/{producto_id}` | Validar UUID de `producto_id`. | Rol `cooperativa`. | Dar de baja sin borrar físicamente; la operación es idempotente para un producto ya inactivo y solo afecta el inventario propio. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 PRODUCTO_NO_ENCONTRADO`; `500 ERROR_INTERNO`. Éxito: `204` sin cuerpo. |

### Pedidos

| Endpoint | Validaciones de entrada (`validations/`) | Permiso (`middlewares/`) | Reglas de negocio (`services/`) | Errores |
| --- | --- | --- | --- | --- |
| `POST /pedidos` | Validar UUID de `cooperativa_id` y `clave_confirmacion`; `items` debe ser arreglo no vacío. Cada ítem debe tener UUID de producto, cantidad entera positiva y precio esperado decimal sin signo, de hasta dos decimales y dentro de `numeric(12,2)`. Rechazar productos repetidos, campos desconocidos y cuerpos incompletos. | Rol `comprador`. | Un pedido pertenece a una sola cooperativa: todos los productos deben existir en el catálogo indicado. Comprobar cooperativa existente, producto existente y activo, stock suficiente y precio vigente. La misma clave con contenido equivalente devuelve el pedido existente sin volver a descontar stock; si el contenido difiere, es conflicto. Para comprar de distintas cooperativas, separar el carrito en pedidos distintos. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 COOPERATIVA_NO_ENCONTRADA` o `404 PRODUCTO_NO_ENCONTRADO` (incluye producto que no pertenece a esa cooperativa); `409 PRODUCTO_INACTIVO`, `409 STOCK_INSUFICIENTE`, `409 PRECIO_MODIFICADO` o `409 CLAVE_CONFIRMACION_REUTILIZADA`; `500 ERROR_INTERNO`. Éxito: `201` nuevo o `200` reintento. |
| `GET /pedidos` | Validar paginación y `estado` opcional dentro de `recibido`, `preparado` o `entregado`. | Cuenta autenticada con rol `comprador` o `cooperativa`. | Filtrar por `comprador_id` autenticado o `cooperativa_id` autenticada, respectivamente, y aplicar el estado solicitado. Ordenar según el contrato; página vacía devuelve `datos: []`. | `400 DATOS_INVALIDOS`; `401`; `403`; `500 ERROR_INTERNO`. |
| `GET /pedidos/{pedido_id}` | Validar UUID de `pedido_id`. | Cuenta autenticada con rol `comprador` o `cooperativa`. | Permitir lectura solo al comprador que creó el pedido o a la cooperativa que lo recibió; fuera de ese alcance, ocultar el recurso. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 PEDIDO_NO_ENCONTRADO`; `500 ERROR_INTERNO`. |
| `PATCH /pedidos/{pedido_id}/estado` | Validar UUID y cuerpo JSON con `estado` igual a `preparado` o `entregado`; rechazar otros valores y campos desconocidos. | Rol `cooperativa`. | Actualizar solo pedidos recibidos por la cooperativa autenticada. Permitir únicamente `recibido → preparado` y `preparado → entregado`; repetir el estado solicitado devuelve la fecha original. La actualización debe ser condicional al estado de origen para evitar carreras. | `400 DATOS_INVALIDOS`; `401`; `403`; `404 PEDIDO_NO_ENCONTRADO`; `409 TRANSICION_INVALIDA` con estado actual y solicitado; `500 ERROR_INTERNO`. Éxito: `200`. |

En un pedido, los productos de otra cooperativa no se aceptan como líneas del mismo pedido: el `producto_id` debe pertenecer a la `cooperativa_id` recibida. El servicio responde `404 PRODUCTO_NO_ENCONTRADO`, sin revelar un catálogo ajeno.

### Ventas

| Endpoint | Validaciones de entrada (`validations/`) | Permiso (`middlewares/`) | Reglas de negocio (`services/`) | Errores |
| --- | --- | --- | --- | --- |
| `GET /ventas` | Requerir `desde` y `hasta` como fechas válidas `AAAA-MM-DD`, `desde < hasta`, y `agrupar_por` dentro de `producto`, `mes` o `mes_y_producto`. | Rol `cooperativa`. | Consultar solo ventas de la cooperativa autenticada y pedidos `entregado`; interpretar el rango en `America/Argentina/Jujuy`, usar precios históricos y devolver `datos: []` si no hay ventas. | `400 DATOS_INVALIDOS`; `401`; `403`; `500 ERROR_INTERNO`. |

### Transacciones y consistencia de errores

La validación de sintaxis, autenticación y permisos previos a abrir una transacción no requiere rollback. En `POST /pedidos`, una vez iniciada la transacción, cualquier fallo de negocio o de base de datos antes del `COMMIT` —cooperativa o producto inexistente, producto inactivo, stock insuficiente, precio modificado, clave reutilizada con datos distintos o fallo al insertar/descontar— debe ejecutar `ROLLBACK`. Así no queda una cabecera o un detalle parcial ni se descuenta stock si no se guardó el pedido completo. El `COMMIT` ocurre solo después de insertar todas las líneas y aplicar todos los descuentos.

Los cambios de stock de `PATCH /productos/{producto_id}` deben mantener el ajuste atómico sobre el saldo vigente, como establece la sección de confirmación y stock. Si falla la operación después de iniciar su transacción, se revierte el ajuste completo. Una transición de estado de pedido se realiza en un único `UPDATE` condicional al estado de origen; si no se produce la transición, se responde con el error de alcance o transición que corresponda y no se conserva una actualización parcial.

