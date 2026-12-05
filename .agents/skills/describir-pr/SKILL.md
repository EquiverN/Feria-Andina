---
name: describir-pr
description: Redacta una descripción de pull request de Feria Andina a partir del diff y de verificaciones observadas. Usala para preparar o actualizar el texto de un PR local.
---

Confirmá la rama y la base prevista. Revisá el alcance con `git diff`, el estado
con `git status --short` y los archivos nuevos con
`git ls-files --others --exclude-standard`. Incluí los cambios sin commit al
describir el trabajo local. Si la rama de destino todavía carece de cambios de
un módulo previo, explicá cómo afecta el diff del PR.

Redactá en español cuatro secciones.

- **Qué cambia**. Resumí el comportamiento y los archivos que le importan a la revisión.
- **Por qué**. Vinculá cada cambio con el objetivo del PR.
- **Cómo probarlo**. Indicá los comandos, los requisitos y el resultado que observaste. Marcá lo pendiente y distinguí una comprobación local de una corrida de GitHub Actions.
- **Riesgos**. Mencioná limitaciones de la base, entorno o despliegue respaldadas por el diff o los resultados.

Entregá el texto como borrador. Cualquier publicación requiere autorización
explícita. Usá enlaces a PR y corridas cuando ya existan.
