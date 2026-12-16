# Feria Andina

MVP de comercio para las cooperativas de la Quebrada y la Puna. El frontend
usa React, Redux Toolkit y Vite. La API usa Express, TypeScript y PostgreSQL.

[Recorrido del AI Developer Accelerator: 12 módulos y defensa frontend](docs/recorrido-ai-developer-accelerator.md)

## Instalación

Necesitás Node.js 26, npm y una instancia local de PostgreSQL con `createdb`
y `psql` en el PATH. GitHub Actions usa PostgreSQL 18.7.

Ejecutá los comandos desde la raíz. En Windows, `npm.cmd` funciona aunque
PowerShell bloquee `npm.ps1`. En otras terminales usá `npm` y la sintaxis
equivalente para exportar variables.

```powershell
node --version
npm.cmd --version
npm.cmd --prefix api ci
npm.cmd --prefix web ci
```

## Bases locales y datos de demostración

Usá un rol local que pueda crear bases. El ejemplo supone autenticación local
sin contraseña. Si tu instancia requiere una contraseña, usá la configuración
de tu instalación y una URI con la contraseña codificada para URL.

```powershell
$env:PGHOST = '127.0.0.1'
$env:PGPORT = '5432'
$env:PGUSER = 'TU_ROL'
createdb feria_andina
createdb feria_andina_pruebas
psql -X -v ON_ERROR_STOP=1 -d feria_andina -f api/001-catalogo.sql -f api/002-pedidos.sql -f api/003-sesiones.sql

$env:DATABASE_URL = 'postgresql://TU_ROL@127.0.0.1:5432/feria_andina'
$env:DEMO_CLAVE = 'FeriaDemo-Local-2026'
npm.cmd --prefix api run demo
```

Si ya tenés una base de Módulo 5 con las dos primeras migraciones, aplicá
solo `psql -X -v ON_ERROR_STOP=1 -d feria_andina -f api/003-sesiones.sql`.
En la base de pruebas, la suite crea y elimina sus propios esquemas.

La carga inicial genera dos cooperativas, tres cuentas, seis productos y
ocho pedidos en distintos estados. Las entregas históricas abarcan los
seis meses anteriores. Consultá también el año anterior si el período
cruza enero. Una nueva ejecución conserva los datos y las contraseñas
que ya se cargaron. Usá la contraseña ficticia del ejemplo solo en la demo.

| Email | Rol | Cooperativa |
| --- | --- | --- |
| `cooperativa@example.test` | Cooperativa | Manos de la Quebrada |
| `puna@example.test` | Cooperativa | Raíces de la Puna |
| `comprador@example.test` | Comprador | Elige en el catálogo |

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | URI de desarrollo. El servidor admite también el entorno estándar de `pg`. La carga de demo requiere una URI explícita. |
| `DEMO_CLAVE` | Contraseña ficticia de al menos 12 caracteres para la primera carga. |
| `PORT` | Puerto local de la API. El proxy de Vite apunta al puerto predeterminado `3000`. |
| `PG_CONNECTION_TIMEOUT_MS` | Límite de conexión. Predeterminado `2000` ms. |
| `PG_STATEMENT_TIMEOUT_MS` | Límite de sentencia. Predeterminado `5000` ms. |
| `DATABASE_URL_PRUEBAS_PEDIDOS` | URI de una base de pruebas separada. El rol debe poder crear esquemas. |

Consultá el [ejemplo de entorno](.env.example). Los plazos de PostgreSQL
aceptan enteros entre 1 y 2147483647 milisegundos.

## Arranque y recorrido

En la terminal que tiene `DATABASE_URL`, arrancá la API. En otra terminal
iniciá Vite y abrí [Feria Andina](http://127.0.0.1:5173/).

```powershell
# Terminal 1
npm.cmd --prefix api start

# Terminal 2
npm.cmd --prefix web run dev
```

1. Ingresá como `cooperativa@example.test`. En **Productos y stock**,
   publicá un producto con precio y tres unidades disponibles.
2. Cerrá la sesión e ingresá como `comprador@example.test`. En **Explorar
   productos**, elegí **Manos de la Quebrada** y agregá dos unidades.
3. Abrí la **Bolsa** y confirmá. El pedido figura como recibido y el
   catálogo muestra una unidad disponible.
4. Volvé a ingresar como la primera cooperativa. En **Pedidos**, marcá el
   pedido como **Preparado** y después **Entregado**.
5. Abrí **Ventas**. La compra aparece por producto y en el mes de la entrega.
6. Ingresá como `puna@example.test` para comprobar el aislamiento del panel.
   Ambos catálogos públicos siguen disponibles en **Explorar productos**.

La API comprueba roles y pertenencia a la cooperativa. Deriva las contraseñas
con scrypt y emite tokens opacos con vigencia de ocho horas. El navegador
conserva la sesión y la bolsa en memoria durante la navegación. Si recargás
la página, tenés que ingresar de nuevo. La confirmación descuenta stock
con el pedido en una transacción. Un reintento equivalente con la misma
clave devuelve el pedido existente.

Ventas contabiliza pedidos `entregado` por fecha de entrega en
`America/Argentina/Jujuy`. Los importes usan los precios confirmados en
las líneas. La baja lógica conserva el historial de pedidos y ventas.

## Verificación

```powershell
$env:DATABASE_URL_PRUEBAS_PEDIDOS = 'postgresql://TU_ROL@127.0.0.1:5432/feria_andina_pruebas'
npm.cmd run check
npm.cmd --prefix api run typecheck
npm.cmd --prefix web run typecheck
```

`npm run check` ejecuta lint, todas las pruebas y el build de Vite en
`web/dist/`. La API ejecuta TypeScript directamente con Node.js. GitHub
Actions comprueba los PR hacia `main` con PostgreSQL descartable.

- [Contrato OpenAPI](docs/openapi.yaml)
- [Bitácora del Módulo 6](docs/bitacora-m6.md)
- [Resultados del recorrido HTTP](docs/evidencias/m6/recorrido-http.md)
- [Captura de inicio en escritorio](docs/evidencias/m6/inicio-escritorio.jpg)
- [Imágenes de demostración](web/public/imagenes/README.md)
