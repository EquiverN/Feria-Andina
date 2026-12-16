# Bitácora M12 · Defensa profesional de Feria Andina

## Estado y objetivos

El Módulo 12 cerró el recorrido del AI Developer Accelerator con una exposición profesional individual del proyecto Feria Andina. Sus objetivos fueron preparar y realizar la defensa, explicar decisiones técnicas con evidencia, presentar el aporte individual dentro del trabajo del equipo y organizar un cierre reproducible para futuras oportunidades laborales.

La exposición fue realizada exitosamente, según la confirmación del desarrollador. La calificación oficial y el certificado quedan pendientes; este repositorio no afirma que el certificado haya sido obtenido.

## Rol individual

Mi rol fue **Frontend Developer**. El foco de mi presentación estuvo en la experiencia de catálogo y compra: tarjetas con disponibilidad, navegación paginada, bolsa, confirmación y lectura de los estados visibles para el comprador. La documentación distingue mis aportes individuales de los resultados colectivos y de las tareas realizadas con asistencia de IA.

## Preparación de la exposición

La preparación incluyó:

- revisar el recorrido del producto y el orden de la demostración;
- preparar una demo local aislada con datos ficticios;
- comprobar visualmente inicio, catálogo, stock, paginación, bolsa, inicio de sesión, confirmación y pedidos;
- seleccionar capturas reales para respaldar la explicación;
- ensayar el relato técnico y el pitch;
- registrar límites conocidos, como la validación móvil pendiente y el comportamiento de conservar la página al volver a una cooperativa.

La demo local partió del commit `368331c5c1b2674e482178d6381bda9a105e8e82` de `feature/empleabilidad-m11`. La carpeta temporal no era un clon Git ni se utilizó como fuente para modificar el código de la aplicación.

## Cinco bloques de la defensa

Según la [presentación](evidencias/m12/Feria_Andina_Defensa_Final_Corregida.pptx) y el [guion reconstruido](evidencias/m12/guion-defensa.md):

1. **Pitch:** problema de las cooperativas, solución, rol frontend y resultado colectivo.
2. **Demo:** catálogo, bolsa, confirmación y consulta del pedido.
3. **Decisión técnica:** mostrar el total de páginas sin ampliar el contrato.
4. **IA con evidencia:** casos límite de navegación y corrección de descuentos.
5. **Aprendizajes:** organización, autonomía y experiencia móvil.

## Decisión técnica: indicador de paginación

Se mantuvo el total de páginas que el catálogo ya calculaba para controlar el botón **Siguiente** y se reutilizó para mostrar «Página X de Y». La decisión acotó el cambio al indicador y sus pruebas: no modificó la API, la base de datos ni la lógica de navegación. El beneficio es que el comprador conoce el alcance del catálogo sin avanzar hasta el final.

En la demo se observó una cooperativa con 41 productos, tres páginas de 20, 20 y 1 producto. Los controles permanecen ocultos para una cooperativa con dos productos. También quedó registrado un comportamiento pendiente: al volver a una cooperativa se conserva la página anterior. No se cambió sin autorización; debe definirse si se desea recordar la página por cooperativa o reiniciar en la primera.

## Uso de ChatGPT y Codex

- **ChatGPT:** apoyo para interpretar la consigna, preparar prompts, estructurar el relato y revisar la comunicación profesional.
- **Codex:** diagnóstico del repositorio, implementación y pruebas históricas del indicador, preparación documental, verificación de enlaces y organización de evidencias.
- **Desarrollador:** revisión de propuestas, decisiones de alcance, confirmación de la exposición y validación de qué resultados podían declararse.

La IA fue utilizada como apoyo revisable. No se presentan sugerencias generadas por IA como decisiones humanas ni resultados del equipo como logros individuales exclusivos.

## Acierto y error de la IA

**Acierto:** ayudó a convertir una necesidad ambigua —conocer cuántas páginas quedan— en criterios reproducibles: 21 productos para dos páginas, cambio de cooperativa, estados de los botones y catálogos vacíos o de una sola página.

**Error:** las propuestas iniciales de [M1](comparativa-m1.md) no rechazaban descuentos superiores al 100 %. Se [corrigió la validación](https://github.com/EquiverN/Feria-Andina/commit/634112f9891a25b8c18274555aeeffa6952f0cd1) y la suite del carrito pasó de tres a nueve casos. El comportamiento al volver a una cooperativa es una observación separada, no un error atribuido a la IA.

## Resultados de pruebas automatizadas

En la preparación local de la demo se registraron:

- 24 pruebas de frontend aprobadas, en cuatro archivos y sin fallos;
- lint de frontend aprobado;
- typecheck de frontend aprobado;
- build de frontend aprobado, con 36 módulos transformados.

Estas pruebas usan jsdom y respuestas simuladas de la API. También se verificó manualmente el recorrido HTTP, la persistencia en PostgreSQL local aislado y el flujo visual en Microsoft Edge. Los resultados históricos del MVP —116 pruebas en CI, incluidas 22 integraciones— pertenecen al equipo y se conservan en M6; no se suman a los resultados propios de esta preparación.

## Reflexión final

La defensa permitió presentar Feria Andina como una experiencia profesional concreta: traducir una necesidad de navegación a una mejora acotada, respaldarla con pruebas y explicar sus límites con honestidad. El aprendizaje central fue que una buena colaboración con IA exige contexto, revisión humana, pruebas reproducibles y atribución clara.

## Estado de cierre

- Exposición individual: **realizada exitosamente**, según confirmación del desarrollador.
- Calificación oficial: **pendiente**.
- Certificado del programa: **pendiente**.
- Pull requests históricos: conservados sin merge.
- [Evidencias y procedencia](evidencias/m12/README.md) · [Perfiles y materiales](enlaces-profesionales.md) · [Recorrido completo](recorrido-ai-developer-accelerator.md)
