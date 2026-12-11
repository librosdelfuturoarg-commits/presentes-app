# Cómo entregar el contenido definitivo

1. Abrir `preguntas.csv` y `reflexiones.csv` en Google Sheets o Excel (ya traen el contenido provisorio actual).
2. Editar:
   - **Corrección menor** (tilde, coma, palabra): cambiar el texto y **dejar el mismo id**.
   - **Pregunta nueva o cambio de sentido**: agregar una fila con el **id vacío**. Se le asigna el próximo número; los IDs nunca se reutilizan.
   - **Retirar**: borrar la fila. Queda archivada y sale del juego.
   - `nivel`: Descubrir, Acercarnos o Profundizar. `etiquetas`: opcional, separadas por `|`.
3. Descargar como CSV y reemplazar estos archivos.
4. Probar sin escribir nada: `npm run content:import -- --preguntas content/plantillas/preguntas.csv --reflexiones content/plantillas/reflexiones.csv --dry-run`
5. Importar con versión: el mismo comando sin `--dry-run` y con `--version 0.1.0`.

Para 0.1 se necesitan 10 preguntas activas por nivel y 10 reflexiones.
