# Roadmap

## Para cerrar 0.1
- [ ] Contenido definitivo 30 + 10 (ChatGPT/Alex): planillas en `content/plantillas/` (ver LEEME.md).
- [ ] Logo e isotipo SVG definitivos; iconos PWA definitivos (hoy: P amarilla provisoria).
- [ ] Cotejar cada pantalla con las referencias originales.
- [ ] Decisiones de diseño: contraste transición, azul exacto del cierre (hoy #17205A), splash.
- [ ] Lista de espera: definir servicio online separado (el Master no lo define).
- [ ] Pruebas en dispositivos reales: ver PRUEBAS_DISPOSITIVOS.md.
- [ ] Netlify `develop` → validación → aprobación → `main`.

## Decisiones tomadas que necesitan aprobación
1. Mazo agotado tiene precedencia sobre nivel agotado en progresivo/aleatorio/manual; en nivel fijo manda el nivel.
2. Sin nombres: «Persona 1» / «Persona 2». Nombres iguales: «Ana 1» / «Ana 2».
3. Al recuperar un encuentro en pantalla de pregunta, el bloqueo de 3 s no se reinicia.
4. IDs del contenido definitivo: proponer reusar PAR-000001–030 (el provisorio nunca se publicó) o arrancar en 031.
5. Bordes de campos y opciones en #8C8882 (gris cálido oscurecido) en lugar de #C8C3BA, por contraste WCAG 1.4.11. Las tarjetas decorativas siguen en #C8C3BA.
6. Contenido validado se distribuye dentro del build y queda en Cache Storage vía precache, no copiado a la tabla `content` de IndexedDB: es la misma garantía offline con menos piezas. La tabla queda reservada para descargas autorizadas (comercial). Si se prefiere cumplir el Master literal, se agrega la copia.

## Riesgos conocidos
- Netlify «Team protection» bloquea el service worker (el navegador lo descarga sin la cookie de sesión → 401): con la protección activa no hay offline ni instalación. Para probar PWA y para las parejas de prueba, el sitio de pruebas tiene que estar sin protección.
- AT-58: el navegador puede activar el SW nuevo si se cierran todas las pestañas con un encuentro guardado. Mitigación actual: al reabrir, si la pregunta guardada ya no existe en el contenido nuevo, el encuentro se descarta como dañado (sin tocar favoritas ni historial). Probar en dispositivos.
- Compartir no funciona dentro del visor de Claude (bloquea Web Share); sí en Netlify.
