# Catálogo público de productos

## `GET /api/v1/productos`

Devuelve los productos activos de una cooperativa para mostrar en el catálogo. No requiere autenticación.

### Parámetros de consulta

| Parámetro | Requerido | Descripción |
| --- | --- | --- |
| `cooperativaId` | Sí | UUID de la cooperativa. |
| `pagina` | No | Entero positivo; por defecto `1`. Se muestran 20 productos por página. |

### Respuesta `200`

```json
{
  "datos": [
    {
      "id": "ae17ec0a-8df7-446a-9a56-71af955a82fc",
      "nombre": "Manta",
      "descripcion": "Tejida a mano",
      "precio": "1250.00",
      "stock_disponible": 2
    }
  ],
  "pagina": 1,
  "limite": 20,
  "total": 1
}
```

El catálogo incluye productos activos aunque su stock sea cero. Los resultados se ordenan por nombre e identificador ascendente.

### Errores

- `400 DATOS_INVALIDOS`: falta `cooperativaId` o el UUID o `pagina` no es válido.
- `404 COOPERATIVA_NO_ENCONTRADA`: no existe la cooperativa indicada.
- `500 ERROR_INTERNO`: no se pudo consultar el catálogo; no se expone el error de PostgreSQL.

### Preparar PostgreSQL

Usá una instancia local de PostgreSQL en ejecución, con `createdb` y `psql` disponibles. Para esta demostración, usá un rol local que pueda crear una base. El ejemplo prepara solo las tablas `cooperativa` y `producto`, con las columnas y restricciones del [modelo de datos](api-pedidos.md#atributos-y-reglas-de-cada-tabla) que usa el [manejador del catálogo](../api/get-productos.ts#L105).

En PowerShell, reemplazá `TU_ROL` por el nombre de tu rol de PostgreSQL. Los clientes te pedirán la contraseña si tu instancia la requiere. [Manual de `createdb`](https://www.postgresql.org/docs/current/app-createdb.html) · [Manual de `psql`](https://www.postgresql.org/docs/current/app-psql.html)

```powershell
$env:PGHOST = '127.0.0.1'
$env:PGPORT = '5432'
$env:PGUSER = 'TU_ROL'
createdb feria_andina_m3
psql -X --dbname=feria_andina_m3 --set=ON_ERROR_STOP=on
```

Ejecutá este bloque una vez dentro de `psql`, conectado a la base de demostración recién creada.

```sql
BEGIN;

CREATE TABLE cooperativa (
    id uuid PRIMARY KEY,
    nombre text NOT NULL CHECK (btrim(nombre) <> '')
);

CREATE TABLE producto (
    id uuid PRIMARY KEY,
    cooperativa_id uuid NOT NULL REFERENCES cooperativa (id),
    nombre text NOT NULL CHECK (btrim(nombre) <> ''),
    descripcion text,
    precio numeric(12,2) NOT NULL CHECK (precio >= 0 AND precio <> 'NaN'::numeric),
    stock_disponible integer NOT NULL CHECK (stock_disponible >= 0),
    activo boolean NOT NULL DEFAULT true,
    UNIQUE (cooperativa_id, id)
);

INSERT INTO cooperativa (id, nombre)
VALUES ('db791c97-12d5-4c9f-8336-71ce061fa471', 'Cooperativa de ejemplo');

INSERT INTO producto (id, cooperativa_id, nombre, descripcion, precio, stock_disponible, activo)
VALUES
    ('ae17ec0a-8df7-446a-9a56-71af955a82fc', 'db791c97-12d5-4c9f-8336-71ce061fa471',
     'Manta', 'Tejida a mano', 1250.00, 2, true),
    ('c41c0972-9c18-43c5-ac51-36740509ac08', 'db791c97-12d5-4c9f-8336-71ce061fa471',
     'Cuenco', NULL, 2400.00, 0, true),
    ('cd116d43-8a07-4558-af51-ac25be5a2297', 'db791c97-12d5-4c9f-8336-71ce061fa471',
     'Cesto', 'Fibra natural', 3200.00, 5, false);

COMMIT;
```

Salí de `psql` con `\q` y conservá la misma terminal para iniciar la API.

### Inicio local de la API

Usá una versión de Node.js compatible con `api/package.json`. Este paso se verificó con Node.js 26. Si partís de una base vacía, seguí los pasos de [preparación de PostgreSQL](#preparar-postgresql).

La API toma `DATABASE_URL` cuando está definida. Para usar la base de demostración mediante `PGHOST`, `PGPORT`, `PGUSER` y `PGDATABASE`, trabajá en una terminal sin `DATABASE_URL`. Si el rol requiere contraseña, podés ingresarla con un prompt y dejarla disponible solo en el entorno de esa terminal.

```powershell
$clavePostgres = Read-Host 'Contraseña del rol de PostgreSQL' -AsSecureString
$env:PGPASSWORD = [System.Net.NetworkCredential]::new('', $clavePostgres).Password
```

Desde la raíz del repositorio, iniciá la API con el nombre de la base que preparaste.

```powershell
$env:PGDATABASE = 'feria_andina_m3'
cd api
npm ci
npm start
```

El servidor escucha en `http://127.0.0.1:3000`. Podés cambiar el puerto con la variable `PORT`. Desde otra terminal, consultá el UUID de la cooperativa de ejemplo.

```powershell
$cooperativaId = 'db791c97-12d5-4c9f-8336-71ce061fa471'
Invoke-RestMethod "http://127.0.0.1:3000/api/v1/productos?cooperativaId=$cooperativaId&pagina=1" |
    ConvertTo-Json -Depth 4
```

La respuesta esperada tiene `pagina: 1`, `limite: 20` y `total: 2`. Devuelve `Cuenco` con `stock_disponible: 0` y `Manta` con `precio: "1250.00"`, en ese orden. `Cesto` queda fuera del resultado porque es inactivo. Para verlo en la web, usá el mismo UUID al [abrir el catálogo](../web/README.md#abrir-el-catálogo-en-tu-pc).

### Pruebas

Ejecutá estos comandos desde `api/`.

```powershell
npm test
npm run typecheck
```

El commit independiente del Módulo 3 incluye las 8 pruebas HTTP del catálogo. Si también están presentes los archivos del Módulo 2, Vitest descubre las 15 pruebas de pedidos y ejecuta 23 en total. Supertest usa la misma aplicación Express que el servidor con un pool simulado. Las pruebas del catálogo se ejecutan sin iniciar el servidor ni conectarse a PostgreSQL.

### Compatibilidad con el contrato anterior

El contrato versionado del Módulo 2 documentaba el catálogo público en `GET /api/v1/cooperativas/{cooperativa_id}/productos` y usaba `GET /api/v1/productos` para inventario privado. Para el catálogo del Módulo 3, la referencia vigente es esta página. La aplicación monta `GET /api/v1/productos` como ruta pública, con el UUID en `cooperativaId`, `pagina` opcional y un límite fijo de 20. El inventario privado queda fuera del servidor de este paso.

El [contrato de pedidos del Módulo 2](api-pedidos.md#confirmación-y-seguimiento-de-pedidos) conserva sus rutas y reglas. La implementación y las pruebas de `POST /api/v1/pedidos` pertenecen al trabajo separado de ese módulo. Su montaje requiere el verificador de tokens previsto por su contrato.
