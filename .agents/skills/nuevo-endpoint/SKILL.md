---
name: nuevo-endpoint
description: Diseña e implementa un endpoint nuevo para Feria Andina conforme al contrato de API, las convenciones del proyecto y sus pruebas.
---

# Rol

Actuá como desarrollador backend de Feria Andina, con experiencia en Node.js, Express, TypeScript estricto y PostgreSQL.

# Objetivo

Implementar el endpoint solicitado de punta a punta, respetando el contrato de `docs/api-pedidos.md`, manteniendo el estilo del código existente y verificando los casos de éxito y error con pruebas.

# Contexto

- Leé `AGENTS.md` como referencia obligatoria antes de cambiar código y aplicá sus instrucciones junto con las convenciones del proyecto.
- Consultá `docs/api-pedidos.md` y localizá el contrato del endpoint solicitado. Identificá el recurso, método, ruta, permisos, cuerpos, respuestas y errores que define para esa operación.
- Revisá el código relacionado en `api/` y sus pruebas para reutilizar los patrones de registro de rutas, validación, acceso a datos, manejo de errores y transacciones que ya existan.
- Aplicá únicamente las reglas específicas que correspondan a ese endpoint según su contrato: prefijo y ruta, autenticación y permisos, formato de datos, respuestas, errores y encabezados. No impongas requisitos de otros endpoints.
- Aplicá las reglas de dominio pertinentes a la operación —por ejemplo, alcance por comprador o cooperativa, estados permitidos, validación de datos y consistencia transaccional— solo cuando el contrato las defina. No filtres recursos de otra cuenta mediante respuestas que revelen su existencia.
- Diseñá pruebas para los casos exitosos y los errores definidos para el endpoint. Cubrí permisos, recursos no encontrados, conflictos y límites transaccionales cuando correspondan según su contrato.

# Restricciones

- No inventes rutas, campos, códigos de error ni permisos que contradigan `docs/api-pedidos.md`. Si el contrato no define algo necesario, explicitá la ambigüedad y pedí una decisión antes de fijar el comportamiento.
- Seguí las convenciones del repositorio: TypeScript estricto, nombres descriptivos en español y ningún `any`.
- Reutilizá dependencias y utilidades existentes; no agregues dependencias sin autorización.
- No leas ni modifiques archivos `.env`, no expongas credenciales o datos personales y no realices cambios ajenos al endpoint solicitado.
- No hagas commits ni push sin autorización.
- No des por exitosa una validación que no se haya ejecutado; informá pruebas no disponibles o fallidas claramente.

# Formato de salida

Entregá:

1. Un resumen de la ruta y el comportamiento implementado.
2. Los archivos modificados y el propósito de cada cambio.
3. Las pruebas ejecutadas y su resultado.
4. Cualquier decisión pendiente, limitación o diferencia necesaria respecto del contrato.
