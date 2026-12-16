# Guía de demostración local · M12

Esta guía resume la preparación real de la demo del 14 de diciembre de 2026. La demo fue local y no equivale a un despliegue público.

## Recorrido recomendado

1. Abrir Inicio y presentar el problema.
2. Entrar en **Explorar productos** y elegir **Manos de la Quebrada**.
3. Mostrar un producto disponible y otro agotado.
4. Mostrar «Página 1 de 3», avanzar a la página 3 y comprobar los límites de los botones.
5. Cambiar a **Raíces de la Puna** y observar que sus dos productos no muestran paginación.
6. Volver al catálogo, agregar un producto a la bolsa y cambiar la cantidad.
7. Iniciar sesión como comprador ficticio desde **Ingresar para confirmar**.
8. Confirmar el pedido y abrir **Ver mis pedidos**.
9. Cerrar sesión.

La preparación utilizó datos ficticios, loopback y una base PostgreSQL exclusiva. No se publican cuentas, claves, bases ni logs de esa preparación.

## Reproducción

La carpeta temporal original contenía scripts de arranque y dependencias instaladas, pero esos materiales incluyen rutas privadas, procesos y configuración local; por seguridad no se copian al repositorio. Para reproducir el proyecto desde una copia limpia, usar el [README del proyecto](../../../README.md), el ejemplo de entorno y los comandos de instalación documentados allí.

La ejecución local requiere Node.js, npm y PostgreSQL. Usar siempre credenciales propias de desarrollo y una base separada de producción.

## Cómo obtener las tres páginas de las capturas

En la rama de M12, seguí la instalación del README con Node.js 26 y PostgreSQL, las tres migraciones y la carga de demo en una base nueva y aislada. Elegí una clave ficticia propia. Antes de iniciar la API, ejecutá en esa base de demostración esta adaptación de la carga de M12. Agrega 37 productos ficticios a los cuatro de Manos de la Quebrada. No usar en producción.

```sql
INSERT INTO producto (id, cooperativa_id, nombre, descripcion, precio, stock_disponible, activo)
SELECT ('12000000-0000-4000-8000-' || lpad(numero::text, 12, '0'))::uuid,
       'db791c97-12d5-4c9f-8336-71ce061fa471'::uuid,
       'Producto demo ' || lpad(numero::text, 2, '0') ||
         CASE WHEN numero % 3 = 0 THEN ' - Ceramica' WHEN numero % 3 = 1 THEN ' - Tejido' ELSE ' - Quinua' END,
       'Producto ficticio preparado exclusivamente para la exposicion M12.',
       (1000 + numero * 100 + 0.50)::numeric(12,2),
       CASE WHEN numero % 9 = 0 THEN 0 ELSE 8 END,
       true
FROM generate_series(1, 37) AS numero
ON CONFLICT DO NOTHING;
```

Iniciá API y web como indica el README. Verificá 41 productos (20 + 20 + 1), Cuenco de barro disponible y Manta de alpaca sin precio y deshabilitada. En la tercera página agregá Quinua de la Puna: una unidad cuesta ARS 6.500, dos suman ARS 13.000. Usá la cuenta de comprador de ejemplo. Confirmar consume stock y vacía la bolsa; recargar descarta la sesión. Al volver desde Raíces puede recuperarse la página 3; pasá por Inicio para reiniciar.
