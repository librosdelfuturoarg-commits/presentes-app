# Roadmap

## Para cerrar 0.1
- [x] Contenido candidato 0.1.0-rc1 cargado (ChatGPT). Pendiente: revisión editorial (Gemini) y aprobación → 0.1.0.
- [ ] Logo e isotipo SVG definitivos; iconos PWA definitivos (hoy: P amarilla provisoria).
- [ ] Cotejar cada pantalla con las referencias originales.
- [ ] Decisiones de diseño: contraste transición, azul exacto del cierre (hoy #17205A), splash.
- [ ] Activar «Form detection» en Netlify (Forms) para pruebas y producción, y las notificaciones por email.
- [ ] Pruebas en dispositivos reales: ver PRUEBAS_DISPOSITIVOS.md.
- [ ] Netlify `develop` → validación → aprobación → `main`.

## Decisiones aprobadas (2026-12-11)
1. Mazo agotado tiene precedencia sobre nivel agotado en progresivo/aleatorio/manual («Ya jugaron todo el mazo»); en nivel fijo manda el nivel.
2. Sin nombres: «Jugador 1» / «Jugador 2». Nombres iguales: «Ana 1» / «Ana 2».
3. Al retomar un encuentro en una pregunta, el bloqueo de 3 s vuelve a empezar.
4. El contenido definitivo reusa PAR-000001… (el provisorio nunca se publicó): importar con `--reemplazar-provisorio`.
5. El contenido validado viaja en el build y queda en Cache Storage (precache); no se copia a IndexedDB. Actualizar el Master en este punto.
6. Bordes de controles en #8C8882 (gris cálido oscurecido, WCAG 1.4.11); tarjetas decorativas en #C8C3BA.
7. Lista de espera y feedback con Netlify Forms (servicio online separado; nunca datos del juego).

Incorporadas en PRESENTES_MASTER.md versión 1.1 (2026-12-11).

## Decisiones de diseño (2026-12-11)
- Aprobado: isotipo ·p· (p con dos puntos coral); el logo de la app conserva los dos puntos amarillos; apertura en fondo crema. Idea de animación A «Despliegue» (por defecto).
- A confirmar: color del logo en la app (hoy azul #2346BE; las exploraciones usan negro azulado); colores de las exploraciones (#252A36, #F27461, #F5D66B) vs paleta del Master (#101521, #FF7859, #FFCA48); archivos SVG de origen para reemplazar la vectorización.

## Pendientes de baja prioridad
- (Auditoría Gemini, AT-58, decidido 2026-12-11: no hacer por ahora) Si el navegador activa una versión nueva con preguntas retiradas mientras hay un encuentro guardado, ese encuentro se descarta como dañado (favoritas e historial se conservan). Posible mejora futura: «reparar» el encuentro (conservar turno, modo y progreso; reemplazar la pregunta retirada por otra del mismo nivel). Requiere aprobación porque cambia la regla del Master «encuentro dañado: permitir nuevo».

## Riesgos conocidos
- Netlify «Team protection» bloquea el service worker (el navegador lo descarga sin la cookie de sesión → 401): con la protección activa no hay offline ni instalación. Para probar PWA y para las parejas de prueba, el sitio de pruebas tiene que estar sin protección.
- AT-58: el navegador puede activar el SW nuevo si se cierran todas las pestañas con un encuentro guardado. Mitigación actual: al reabrir, si la pregunta guardada ya no existe en el contenido nuevo, el encuentro se descarta como dañado (sin tocar favoritas ni historial). Probar en dispositivos.
- Compartir no funciona dentro del visor de Claude (bloquea Web Share); sí en Netlify.
