# Recorrido AI Developer Accelerator · Feria Andina

Este índice reúne los 12 módulos del programa y enlaza las evidencias disponibles en el repositorio. Las bitácoras describen el proceso y sus límites; cuando una evidencia no está publicada o no se verificó, se indica explícitamente.

## Módulos

| Módulo | Objetivo y aprendizaje | Bitácora / evidencias |
| --- | --- | --- |
| 1 | Comparar herramientas de IA y reconocer criterios de uso responsable. | [Comparativa M1](comparativa-m1.md): detectar descuentos inválidos y ampliar pruebas. |
| 2 | Diseñar el modelo de datos y el contrato de API de pedidos. Aprender a precisar prompts y revisar validaciones. | [Bitácora M2](bitacora-m2.md) · [API de pedidos](api-pedidos.md) |
| 3 | Integrar catálogo, Express, React y pruebas; revisar críticamente una primera propuesta de IA. | [Bitácora M3](bitacora-m3.md) · [contrato del catálogo](api-catalogo-productos.md) |
| 4 | Comprobar el control de stock de pedidos y aprender a probar casos límite. | [Bitácora M4](bitacora-m4.md) · [Cobertura](evidencias/cobertura-m4.md) |
| 5 | Automatizar lint, pruebas, typecheck, build y CI con PostgreSQL. | [Bitácora M5](bitacora-m5.md) · [workflow](../.github/workflows/ci.yml) |
| 6 | Construir y verificar el MVP de catálogo, bolsa, compra, roles y panel de cooperativa. | [Bitácora M6](bitacora-m6.md) · [recorrido HTTP](evidencias/m6/recorrido-http.md) |
| 7 | Mejorar el indicador de paginación y comunicar el cambio con alcance verificable. | [Bitácora M7](bitacora-m7.md) · [PR #6](https://github.com/EquiverN/Feria-Andina/pull/6) |
| 8 | Preparar storytelling y pitch profesional del proyecto. | [Bitácora M8](bitacora-m8.md) · [pitch](https://drive.google.com/file/d/1IqU1J0O9AGajGyDyFHedHzChItu2kSVY/view?usp=drive_link) |
| 9 | Preparar retrospectiva y acuerdos de trabajo colaborativo. | [Bitácora M9](bitacora-m9.md) · [acuerdos](acuerdos.md) |
| 10 | Consolidar aprendizaje profesional y plan de desarrollo. | [Plan externo de desarrollo de videojuegos](https://github.com/EquiverN/game-developer-learning-plan) · organizar objetivos futuros, sin bitácora local. |
| 11 | Organizar empleabilidad, portfolio, LinkedIn y respuestas STAR. | [Bitácora M11](bitacora-m11.md) · [README de portfolio](https://github.com/EquiverN/EquiverN/blob/main/README.md) |
| 12 | Defender el proyecto, ordenar evidencias y cerrar el recorrido profesional. | [Bitácora M12](bitacora-m12.md) · [evidencias M12](evidencias/m12/) · [enlaces profesionales](enlaces-profesionales.md) |

## Qué está publicado

Al cierre, los PR [#1](https://github.com/EquiverN/Feria-Andina/pull/1) (catálogo) y [#4](https://github.com/EquiverN/Feria-Andina/pull/4) (plantillas) estaban integrados en main. M4 tiene rama propia y continúa en [#2](https://github.com/EquiverN/Feria-Andina/pull/2) y [#3](https://github.com/EquiverN/Feria-Andina/pull/3), ambos abiertos. Sobre el MVP se encadenan los PR abiertos #6 → [#7](https://github.com/EquiverN/Feria-Andina/pull/7) → [#8](https://github.com/EquiverN/Feria-Andina/pull/8) → [#9](https://github.com/EquiverN/Feria-Andina/pull/9). M9 recoge propuestas, no una retrospectiva colectiva confirmada. El CV de M11 se mantiene privado.

## Tecnologías utilizadas

React, TypeScript, Redux Toolkit, Vite, Node.js, Express, PostgreSQL, SQL, Vitest, Testing Library, Supertest, GitHub Actions, Git, Markdown y PowerShell. ChatGPT, GitHub Copilot y Codex se utilizaron como herramientas de apoyo, con revisión humana.

## Aportes individuales documentados

- Rol de Frontend Developer y explicación de la experiencia de catálogo y compra.
- Revisión del alcance de la mejora de paginación y sus criterios de aceptación.
- Preparación del relato individual, pitch y defensa.
- Validación de capturas, pruebas y límites de la demo.
- Diferenciación explícita entre aporte propio, resultados del equipo y asistencia de IA.

Las bitácoras de cada módulo contienen el detalle disponible. No se inventan atribuciones donde la evidencia no permite separar autoría.

## Resultados del equipo

El equipo construyó un MVP con catálogo, bolsa, compra, roles, panel de cooperativa, API y persistencia PostgreSQL. M6 registra 116 pruebas automatizadas en CI, incluidas 22 integraciones con PostgreSQL; esas cifras son resultados colectivos e históricos.

## Uso responsable de IA

Se usó IA con contexto, prompts delimitados, revisión humana, pruebas y registro de límites. La revisión del carrito detectó una validación ausente; las pruebas se ampliaron tras corregirla. Las propuestas de IA no se presentan como decisiones humanas y los resultados colectivos no se atribuyen exclusivamente a una persona.

## Conclusión profesional

El recorrido muestra una transición desde el diseño asistido y la revisión crítica hacia la construcción, automatización, colaboración y presentación profesional de un producto web. El Módulo 12 cierra la evidencia disponible con una exposición realizada exitosamente. La calificación oficial y el certificado permanecen pendientes.
