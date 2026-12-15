# Catálogo de Feria Andina

## Abrir el catálogo en tu PC

1. Iniciá la API siguiendo las [instrucciones del backend](../docs/api-catalogo-productos.md#inicio-local-de-la-api). Para ver productos reales necesitás una cooperativa y sus productos activos en PostgreSQL.
2. En otra terminal, desde la raíz del repositorio, ejecutá estos comandos. El frontend se verificó con Node.js 26.

   ```powershell
   cd web
   npm ci
   npm run dev
   ```

3. Abrí `http://127.0.0.1:5173/?cooperativaId=UUID_DE_LA_COOPERATIVA` y reemplazá el marcador por el UUID de tu cooperativa. Si Vite indica otro puerto, usá el que muestra la terminal.

Vite reenvía las solicitudes `/api` al backend en `http://127.0.0.1:3000`. Si el backend usa otro puerto, ajustá el destino en `vite.config.ts`. Para publicar el build, el servidor que entrega el frontend también debe reenviar `/api` al backend.

## Componentes

- `Catalogo` recibe `cooperativaId` y usa los hooks tipados de Redux para consultar y mostrar las páginas. Informa la carga, los errores y las páginas vacías. El slice `catalogo` usa `createAsyncThunk` y conserva la respuesta paginada de la API.
- `TarjetaProducto` recibe un producto del catálogo. Muestra su nombre y, cuando hay unidades disponibles, el precio en pesos argentinos y el stock. Cuando quedan cero unidades muestra **Sin stock** y oculta el precio.

## Pruebas y compilación

Ejecutá estos comandos desde `web/`.

```powershell
npm test
npm run typecheck
npm run build
```

Las pruebas de la tarjeta usan Vitest y Testing Library. Se pueden ejecutar con la API apagada. El build se genera en `web/dist/`.
