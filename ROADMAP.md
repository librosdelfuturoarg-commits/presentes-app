# Roadmap

## MVP 48 h (hecho en código, pendiente de prueba en dispositivos)
Ver CHANGELOG 0.1.0-mvp.

## Para cerrar 0.1
- Contenido real (30 + 10) y logo/isotipo SVG definitivos; ajustar pantallas contra referencias originales.
- PWA: Vite PWA Plugin + Workbox injectManifest, offline completo, actualizaciones fuera de encuentro (AT-52–61).
- Web Locks entre pestañas (AT-45), migraciones Dexie probadas, contenido en IndexedDB.
- Lista de espera (servicio online a definir), instalación discreta, pantalla de información.
- CI con GitHub Actions, ESLint/Prettier, Playwright, React Testing Library; pruebas en Android Chrome e iPhone Safari reales.
- Pendientes de diseño: contraste blanco/amarillo de transición, tono exacto azul de cierre, animación splash.

## Decisiones tomadas en el MVP que conviene validar
- Mazo agotado tiene precedencia sobre nivel agotado en progresivo/aleatorio/manual; en nivel fijo manda el nivel.
- Sin nombres: «Persona 1» / «Persona 2». Nombres iguales: «Ana 1» / «Ana 2».
- Al recuperar un encuentro en pantalla de pregunta, el bloqueo de 3 s no se reinicia.
