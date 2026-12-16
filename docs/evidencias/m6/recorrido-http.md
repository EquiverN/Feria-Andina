# Evidencia HTTP del Módulo 6

El 4 de diciembre de 2026 se ejecutó el recorrido contra Vite, Express
y PostgreSQL 18.7 en una copia independiente con datos ficticios. Los
requests de la API pasaron por el proxy de Vite. La raíz y las cuatro
imágenes locales devolvieron HTTP 200.

| Requisito | Observación |
| --- | --- |
| RF1 | Iniciaron sesión tres cuentas con sus roles. Una clave incorrecta devolvió 401. Tras cerrar sesión el mismo token devolvió 401. |
| RF2 | Manos de la Quebrada publicó **Cuenco del Abra db15b7** a ARS 12.500,50 con tres unidades. Raíces de la Puna recibió 404 al intentar modificarlo o darlo de baja. |
| RF3 | El pedido **5085ffec** se creó como recibido por ARS 25.001,00. El reintento con la misma clave devolvió el mismo pedido y el stock quedó en una unidad. La edición basada en el stock antiguo devolvió 409. |
| RF4 | El pedido pasó por recibido, preparado y entregado. El salto directo y el retroceso dieron 409. El comprador recibió 403 al intentar cambiarlo y la otra cooperativa obtuvo 404. |
| RF5 | La venta apareció tras la entrega con dos unidades y ARS 25.001,00 en diciembre de 2026. La otra cooperativa carecía de ese producto en ventas y del pedido en el historial. Tras la baja del producto, el catálogo lo retiró y las ventas conservaron el importe histórico. |

La prueba HTTP complementa las [integraciones de PostgreSQL](../../../api/mvp.postgres.test.mjs)
y las [pruebas de interfaz con jsdom](../../../web/src/App.test.tsx).
El [README](../../../README.md) contiene los comandos y las cuentas de
demostración para repetir el recorrido.

La [captura de inicio en escritorio](inicio-escritorio.jpg) ya estaba
presente al retomar la rama. Mide 1920 × 1080 y muestra el aviso de pantalla
completa del navegador. La herramienta de control de Chrome se detuvo al no
poder verificar su URL en Windows, por lo que quedó pendiente el recorrido
visual de este turno y la captura en resolución móvil.
