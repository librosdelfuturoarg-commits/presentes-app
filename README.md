# PRESENTES — app 0.1 (Parejas Soft)

```bash
npm install
npm run dev     # desarrollo
npm test        # pruebas del motor (Vitest)
npm run validate  # valida el contenido (falla si hay errores)
npm run build   # build en dist/ (incluye el service worker)
npm run e2e     # pruebas Playwright (necesita `npx playwright install chromium`)
```

PWA: `src/sw.ts` (Workbox injectManifest) + `public/manifest.webmanifest`. El modo offline solo funciona en HTTPS o localhost (`npm run preview`), no en `npm run dev`.

Netlify: comando `npm run build`, carpeta `dist` (ver `netlify.toml`). Rama `develop` = pruebas, `main` = producción.

Contenido: `content/decks.json`, `content/parejas/questions.json`, `content/parejas/closing.json`.
Para reemplazar el contenido provisorio, cambiar solo `text` (y `levelId`) conservando los IDs y la estructura; luego `npm test`.

## Informe de la prueba con parejas
Exportar el CSV del formulario «feedback» en Netlify (Forms → feedback → Download as CSV) y correr:
```bash
npm run feedback:informe -- ruta/al/export.csv
```
Genera `informe-feedback.md` con los indicadores del Plan de pruebas §8 (no se sube al repo).
