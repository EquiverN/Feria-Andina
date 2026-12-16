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

La carpeta temporal original contenía scripts de arranque y dependencias instaladas, pero esos materiales incluyen rutas privadas, procesos y configuración local; por seguridad no se copian al repositorio. Para reproducir el proyecto desde una copia limpia, usar el [README del proyecto](../../README.md), el ejemplo de entorno y los comandos de instalación documentados allí.

La ejecución local requiere Node.js, npm y PostgreSQL. Usar siempre credenciales propias de desarrollo y una base separada de producción.
