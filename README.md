# PRESENTES — app 0.1 (Parejas Soft)

```bash
npm install
npm run dev     # desarrollo
npm test        # pruebas del motor (Vitest)
npm run build   # build en dist/
```

Netlify: comando `npm run build`, carpeta `dist` (ver `netlify.toml`). Rama `develop` = pruebas, `main` = producción.

Contenido: `content/decks.json`, `content/parejas/questions.json`, `content/parejas/closing.json`.
Para reemplazar el contenido provisorio, cambiar solo `text` (y `levelId`) conservando los IDs y la estructura; luego `npm test`.
