# Feria Andina

Plataforma de comercio para la cooperativa Manos de la Quebrada. La API usa
Express, TypeScript y PostgreSQL. El catálogo web usa React, Redux Toolkit y Vite.

## Requisitos

- Node.js 26 LTS y npm. El pipeline usa Node.js 26.
- PostgreSQL en ejecución, con los clientes `createdb` y `psql` en el PATH.
  Las integraciones y el pipeline usan PostgreSQL 18.7.

Los ejemplos usan PowerShell y se ejecutan desde la raíz del repositorio.
`npm.cmd` funciona en Windows cuando PowerShell bloquea `npm.ps1`. En otras
terminales usá `npm` y la sintaxis de tu terminal para exportar las variables.

## Instalación

```powershell
node --version
npm.cmd --version
npm.cmd --prefix api ci
npm.cmd --prefix web ci
```

Cada componente tiene su propio lockfile. La raíz solo contiene el comando
que combina sus verificaciones.

## PostgreSQL y entorno

Configurá el host, el puerto y el rol de tu instancia local. El rol debe poder
crear las bases de este ejemplo. Si la instancia requiere contraseña, usá la
autenticación de tu instalación local, por ejemplo `PGPASSWORD` en el entorno
de la sesión.

```powershell
$env:PGHOST = '127.0.0.1'
$env:PGPORT = '5432'
$env:PGUSER = 'TU_ROL'
createdb feria_andina
createdb feria_andina_pruebas
psql -X -v ON_ERROR_STOP=1 -d feria_andina -f api/001-catalogo.sql -f api/002-pedidos.sql
```

Aplicá las migraciones una vez sobre una base de desarrollo vacía. Si querés
ver un producto en el catálogo, cargá este dato de demostración una vez.

```powershell
@'
INSERT INTO cooperativa (id, nombre)
VALUES ('db791c97-12d5-4c9f-8336-71ce061fa471', 'Cooperativa de ejemplo');
INSERT INTO producto (id, cooperativa_id, nombre, precio, stock_disponible)
VALUES ('ae17ec0a-8df7-446a-9a56-71af955a82fc', 'db791c97-12d5-4c9f-8336-71ce061fa471', 'Manta', 1250.00, 2);
'@ | psql -X -v ON_ERROR_STOP=1 -d feria_andina
```

Consultá [el ejemplo de entorno](.env.example) y exportá las variables que
correspondan. La API toma los valores del entorno del proceso.

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | URI de PostgreSQL de desarrollo. Si se omite, `pg` usa las variables estándar de PostgreSQL, como `PGHOST`, `PGPORT`, `PGUSER` y `PGDATABASE`. |
| `PORT` | Puerto HTTP local. Predeterminado `3000`. El proxy de Vite apunta a ese puerto. |
| `PG_CONNECTION_TIMEOUT_MS` | Límite de conexión. Predeterminado `2000` ms. |
| `PG_STATEMENT_TIMEOUT_MS` | Límite de la sentencia. Predeterminado `5000` ms. |
| `DATABASE_URL_PRUEBAS_PEDIDOS` | URI de una base de pruebas separada. El rol debe poder crear esquemas. Las integraciones aplican las migraciones en sus propios esquemas y los eliminan al terminar. |

Los tiempos se configuran con enteros entre 1 y 2147483647 milisegundos.

## Arranque

En la terminal donde configuraste PostgreSQL, arrancá la API con los valores
del ejemplo anterior y el puerto predeterminado.

```powershell
$env:PGDATABASE = 'feria_andina'
npm.cmd --prefix api start
```

Si definiste `DATABASE_URL`, asegurate de que apunte a `feria_andina`. La API
escucha en `http://127.0.0.1:3000`. En otra terminal podés consultar el catálogo
y luego iniciar Vite.

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/api/v1/productos?cooperativaId=db791c97-12d5-4c9f-8336-71ce061fa471&pagina=1' |
    ConvertTo-Json -Depth 4
npm.cmd --prefix web run dev
```

Con el dato de demostración, la consulta devuelve una manta y `total: 1`.
Abrí el catálogo en
[http://127.0.0.1:5173/?cooperativaId=db791c97-12d5-4c9f-8336-71ce061fa471](http://127.0.0.1:5173/?cooperativaId=db791c97-12d5-4c9f-8336-71ce061fa471).
Si Vite muestra otro puerto, usá el de la terminal. Cambiá el UUID para ver otra
cooperativa.

El arranque estándar de la API todavía carece de un verificador de tokens,
por lo que `POST /api/v1/pedidos` devuelve `401`. Las pruebas inyectan el
verificador y ejercitan la confirmación con PostgreSQL. Consultá el
[contrato OpenAPI](docs/openapi.yaml) para ambos endpoints.

## Verificación

Configurá la URI de pruebas con el rol y puerto de tu instancia. Si el rol
requiere contraseña, incluí su valor codificado para URL usando tu entorno
local. El ejemplo usa una conexión local sin contraseña.

```powershell
$env:DATABASE_URL_PRUEBAS_PEDIDOS = 'postgresql://TU_ROL@127.0.0.1:5432/feria_andina_pruebas'
npm.cmd run check
npm.cmd --prefix api run typecheck
npm.cmd --prefix web run typecheck
npm.cmd --prefix web run build
```

`npm run check` ejecuta lint y todas las pruebas de los dos componentes.
El lint aplica el chequeo estricto de tipos y verifica declaraciones o
parámetros sin uso y casos `switch` que caen involuntariamente en el
siguiente. Para evitar una verificación parcial, el comando exige la URI de
pruebas de PostgreSQL. El build de frontend se genera en `web/dist/`.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `api/` | Servidor Express, migraciones SQL y pruebas HTTP, de dominio y de integración. |
| `web/` | Catálogo React con Redux, proxy de desarrollo y pruebas de interfaz y carrito. |
| `docs/` | Contrato OpenAPI, documentación de diseño y bitácoras. |
| `.github/workflows/ci.yml` | Verificación de cada PR hacia `main`. |
