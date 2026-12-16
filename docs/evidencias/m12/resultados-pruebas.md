# Resultados de pruebas y verificaciones · M12

## Preparación local de la demo

| Verificación | Resultado |
| --- | --- |
| Frontend: suite automatizada | 24 pruebas aprobadas, cero fallidas |
| Frontend: lint | Aprobado |
| Frontend: typecheck | Aprobado |
| Frontend: build | Aprobado; 36 módulos transformados |
| Recorrido HTTP y PostgreSQL aislado | Verificado manualmente con datos ficticios |
| Recorrido visual en Edge | Verificado en escritorio |
| Validación móvil y auditoría completa de accesibilidad | Pendiente |
| Suite automatizada de API durante M12 | No reejecutada |

Las pruebas de interfaz utilizaron jsdom y respuestas simuladas de la API. Los resultados colectivos históricos del MVP están documentados en [bitacora-m6.md](../../bitacora-m6.md) y no se atribuyen como resultados individuales.

## Límites conocidos

- La demo local no es una demo pública.
- Al cambiar de cooperativa y regresar, la interfaz conserva la página anterior; no se decidió modificar ese comportamiento.
- No se afirma una publicación en producción ni una métrica comercial.

En el cierre se repitió `npm.cmd --prefix web test` sobre la copia de preparación: 24 de 24 en cuatro archivos. Para repetir los demás controles, ejecutá desde web: `npm run lint`, `npm run typecheck` y `npm run build`.

El registro de preparación distingue la compra HTTP (stock de 8 a 6, sin segundo descuento al reintentar) de la visual (Quinua de la Puna, de 24 a 22). En la [CI del MVP](https://github.com/EquiverN/Feria-Andina/actions/runs/47457984963) pasaron 96 de API, incluidas 22 integraciones, y 20 de frontend. Las 24 posteriores no se suman a esas 116.
