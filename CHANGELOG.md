# Changelog

## 0.1.0-mvp.2 — 2026-12-11
- PWA (AT-52–58): Vite PWA Plugin + Workbox injectManifest con SW propio; precache de código, CSS, fuentes, iconos y contenido; navegación offline; manifiesto standalone vertical con iconos provisorios (P amarilla).
- Actualizaciones fuera de encuentro: la versión nueva se descarga y queda en espera mientras haya encuentro activo o guardado; se aplica al volver a bienvenida/selección sin encuentro. Verificado en navegador.
- Estado de preparación offline visible en selección («Listo para jugar sin conexión» / «Preparando…» / error).
- Instalación discreta desde selección (beforeinstallprompt); no insiste si se rechaza; oculta si ya está instalada.
- Protección entre pestañas (AT-45): Web Locks + registro de dueño en IndexedDB con latido; alternativa sin Web Locks; toda escritura verifica la propiedad dentro de su transacción (escritor obsoleto bloqueado). Pantalla «Usar en esta pestaña».
- Contenido (AT-24/25/47): validación de mazo y prefijo de reflexiones y preguntas; script `npm run validate` que bloquea build/CI; limpieza transaccional de favoritas, historial y reflexiones retiradas; versión de contenido registrada.
- Pruebas: 36 unitarias (motor, persistencia, concurrencia, contenido) + 6 E2E Playwright (encuentro completo, recuperación, progresivo, dos pestañas con y sin Web Locks, modo avión).
- CI: GitHub Actions (contenido, lint, tipos, pruebas, build, E2E).
- Corregido: tomar el control en una pestaña la volvía a bloquear.

## 0.1.0-mvp — 2026-12-10
- Motor, pantallas, persistencia, favoritas, Aa, Wake Lock, compartir. Contenido provisorio.
