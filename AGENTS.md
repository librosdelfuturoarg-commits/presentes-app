# AGENTS.md
Antes de programar, leer `PRESENTES_MASTER.md` (fuente de verdad). No agregar ni quitar funcionalidades aprobadas ni reinterpretar diseños.
- Motor puro en `src/engine/` (sin React). Toda regla de juego vive ahí y tiene prueba en `tests/engine/`.
- Contenido en `content/` (JSON), separado del código. Los IDs nunca se reutilizan.
- Persistencia: Dexie en `src/database/db.ts`; Zustand (`src/store/`) no duplica persistencia.
- Correr `npm test` y `npm run build` antes de cada cambio. Registrar cambios en CHANGELOG.md.
- Nunca publicar a producción (`main`) sin aprobación explícita.
- Cambios de base de datos: seguir docs/MIGRACIONES.md. Auditoría externa: docs/GUIA_QA.md. Entregables de diseño/contenido: docs/ENTREGABLES_DISENO_Y_CONTENIDO.md.
- Prueba con parejas: docs/PLAN_DE_PRUEBAS.md. Durante la prueba, build estable: solo correcciones críticas (P0), con versión y fecha registradas.
