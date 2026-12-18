# Changelog

## Rama diseno/transicion — 2026-12-14 (pendiente de aprobación)
- Transición: «Ahora le toca a» pasa a «Le toca preguntar a» (la carta sigue con «Le toca a»).

## Rama diseno/icono — 2026-12-14 (pendiente de aprobación)
- Ícono nuevo de la marca: «p» negra con un punto amarillo a cada lado, sobre crema (opción B, elegida por Alexis). Reemplaza la «P» amarilla en el favicon, el ícono de la app instalada (192, 512 y maskable) y el ícono de iPhone. La animación de apertura sigue con la «P» amarilla. La web (presentes.com.ar) usa el mismo ícono.

## Rama admin/respaldo — 2026-12-14 (pendiente de aprobación)
- Respaldo del registro de compras:
  - Copia automática diaria (función programada `respaldo`, `@daily`) al depósito de Netlify Blobs «presentes-respaldos»; conserva 30 días.
  - `#admin` → «Descargar respaldo» (archivo JSON para guardar fuera de Netlify), «Ver copias automáticas» y «Restaurar» (de una copia diaria o de un archivo), con confirmación.
  - Restaurar vuelve cada pedido del respaldo a su estado de ese momento, conserva las compras registradas después y antes guarda una copia del estado actual.
  - El respaldo tiene lo mismo que el registro: hash del email, nunca el email en claro.
- Pruebas: 4 del servidor y 1 E2E.

## Rama admin/registrar-compra — 2026-12-14 (pendiente de aprobación)
- Administración (`#admin`): «Registrar una compra a mano», para cuando el aviso de Impultienda no llegó y la compra figura pagada en Impultienda. Crea la compra activa (mazo Parejas) con el número de pedido y el email, sin dispositivos; no pisa una compra existente. Si después llega el aviso real del mismo pedido, se suma al registro y conserva los dispositivos; un reembolso o contracargo la revoca igual.
- Pruebas: 3 del servidor (registro, no pisar, aviso posterior + reembolso) y 1 E2E.

## Rama fix/dispositivos-navegador — 2026-12-14 (pendiente de aprobación)
- Límite de dispositivos por compra: de 2 a 4. El navegador interno de Instagram/Facebook y la app instalada en iPhone guardan aparte y contaban como dispositivos distintos.
- Pantalla Activar: si se abre dentro de Instagram, Facebook, Messenger o TikTok, avisa que la abran en su navegador; en Android ofrece «Abrir en Chrome», en iPhone explica cómo abrir en Safari; siempre ofrece «Copiar el link» y deja activar igual.
- Administración: muestra «X de 4» dispositivos.
- Link de compra en la app: «Comprar el mazo completo» lleva al checkout de Impultienda (presentes.impultienda.ar/o/mazo-parejas) con `utm_source=app&utm_medium=muestra`; aparece en la selección (muestra gratis) y ahora también en Activar, adonde lleva «Quiero el mazo completo» al terminar la muestra.
- Soporte: nuevo campo `supportUrl` del mazo, apuntado al formulario https://presentes.com.ar/contacto. Activar muestra «¿No pueden activar? Escríbannos desde el formulario de contacto».
- Prueba E2E «sin conexión» más robusta en WebKit (espera a que el navegador informe el modo sin conexión).
- Pruebas: detección de navegadores internos (3 unitarias), límite de 4 (servidor) y aviso en Activar (2 E2E).

## Rama diseno/pantallas — rediseño visual — 2026-12-13 (pendiente de aprobación)
Basado en el lienzo «Presentes · Pantallas del juego» aprobado por Alexis.
- Logo nuevo en todas las pantallas: «presentes» con un punto amarillo a cada lado, chico y centrado arriba.
- Botón principal siempre en el mismo lugar (termina a 64 px del borde inferior); el contenido largo pasa por debajo de la franja fija.
- Bienvenida: título en dos líneas, «Activen el modo “No molestar”» en negrita y cursiva, globo amarillo de fondo, botón «Empezar».
- Selección: mazos como filas iguales; los disponibles en azul con «JUGAR», los próximos en grises con «Próximamente» y «Quiero saber más» bajo «OTROS MAZOS DISPONIBLES»; botón fijo «Nuestras cartas favoritas». Nombres: Niños, Madres y padres, Nido «Embarazo y primeros años»; Parejas «Para seguir descubriéndose.».
- Configuración: sin título visible; «¿CÓMO SE LLAMAN?» y «¿CÓMO QUIEREN JUGAR?» en recuadros; modos con íconos de la paleta; niveles siempre en su color (los no elegidos, atenuados) y el elegido junto al título. Progresivo mantiene el intervalo 1–10 del Master.
- Transición: crema, «Ahora le toca a» + nombre con subrayado amarillo + «Pasale el celular».
- Carta: márgenes de 32 px, «LE TOCA A …» en mayúscula, pregunta centrada ópticamente (45 %), tamaños 26/32/38 px, nivel en píldora de color.
- Cierre: azul #1c2d9e, comillas al 35 %, «Siempre hay algo más por descubrir…» a mitad de camino entre la reflexión y el botón.
- Favoritas: «Nuestras cartas favoritas», filtros en color de nivel, tarjetas con comillas por color, estado vacío nuevo, botón «Volver».
- Pruebas E2E actualizadas a los textos nuevos; los tres navegadores y axe en verde.
- Devolución de la vista previa (13/12/2026):
  - Bienvenida: «Activen el modo “No molestar” en su celu».
  - Selección: «Mamá y Papá»; el botón «Nuestras cartas favoritas» queda fijo abajo y la lista pasa por detrás con un difuminado (excepción aprobada al «sin degradados»). Corrige que la franja de botones no quedara fija en ninguna pantalla (`overflow: clip` en `.screen`).
  - Carta: tamaños de letra 32 (inicial) → 38 → 44 px; «LE TOCA A SOFÍA (CONTESTA JUAN)».
  - Transición: «(contesta Juan)» en lugar de «Pasale el celular».
  - Carta y Transición: subrayado del nombre, puntos del logo y comillas de fondo en el color del nivel en juego (o del que viene).
  - Configuración: el contador del modo Progresivo en DM Sans.
- Administración del acceso pago en `#admin` (`/api/admin`, protegida con `ADMIN_SECRET`): ver una compra por número de pedido, liberar sus dispositivos y borrar el freno de intentos. Solo toca la lista de dispositivos de ese pedido; favoritas e historial siguen en cada dispositivo. Frena la fuerza bruta (10 claves incorrectas por hora). 6 pruebas del servidor y 1 E2E nuevas.

## Producción — 2026-12-11
- Webhook de Impultienda según la documentación oficial: firma HMAC-SHA256 hex de «timestamp.cuerpo» (headers X-Impultienda-Signature y X-Impultienda-Timestamp), anti-replay de 5 minutos, token opcional en x-impultienda-token. Payload real: `data.order_number`, `data.customer.email`, `data.items[].product_id`.
- Secretos leídos con `Netlify.env`; si falta una variable, la respuesta dice cuál (nunca su valor).

## Rama feature/acceso-pago — fase 2: app — 2026-12-11 (no integrada)
- El build público ya no trae el mazo pago: solo la muestra gratis (5 preguntas de Descubrir + 3 reflexiones). `npm run check:bundle` lo verifica en cada build de Netlify y en CI (AT-85).
- Muestra elegida por Claude a pedido de Alexis (`content/parejas/muestra.json`): PAR-000001, 000002, 000005, 000008, 000009 · PAR-C-000002, 000003, 000006. Se regenera con `npm run content:sample` y la valida `npm run validate`.
- Pantalla «Activar» (email de la compra + número de pedido); enlace directo `#activar`; botón «Ya lo compré: activar» en la tarjeta del mazo.
- Al terminar la muestra: «Quiero el mazo completo» → cierre → Activar.
- El mazo activado se guarda en el dispositivo y funciona sin conexión; se revalida cada 7 días con conexión y sin encuentro en curso. Si la compra fue reembolsada o anulada, vuelve a la muestra y lo avisa.
- Info del mazo muestra el pedido activado. `buyUrl` y `supportEmail` del mazo quedan vacíos hasta tener la tienda.
- Pruebas: 71 unitarias; E2E nuevas de muestra, activación, errores, sin conexión, revocación y accesibilidad (servidor simulado) en los tres navegadores.

## Rama feature/acceso-pago — fase 1: servidor — 2026-12-11 (no integrada)
- Netlify Functions: `/api/impultienda` (webhook: pago confirmado, reembolso, contracargo; verificación de firma HMAC o token; idempotente), `/api/activar` (email + pedido → token; máx. 2 dispositivos; límite de intentos), `/api/mazo` (contenido pago con token y compra activa), `/api/estado` (revalidación).
- Netlify Blobs con lectura consistente; email guardado solo como hash con clave secreta.
- Contenido pago solo dentro de la función `/api/mazo`.
- 17 pruebas del servidor; tipos del servidor verificados en `npm run typecheck`.
- Pendiente: confirmar formato exacto de la firma con un evento real de «Enviar prueba».
- Guía para Alexis: docs/ACCESO_PAGO_CONFIGURACION.md.

## Herramientas — 2026-12-11 (sin cambios en la app publicada)
- `npm run feedback:informe`: indicadores del Plan de pruebas §8 desde el CSV de Netlify Forms (promedios y % sobre válidas, semáforo, modos, textos a clasificar; excluye envíos «PRUEBA»). 4 pruebas.
- Seguridad (AT-75): `npm audit` sin vulnerabilidades en dependencias de producción; CI falla ante vulnerabilidades altas de producción; Dependabot semanal hacia develop. 4 vulnerabilidades moderadas solo en herramientas de compilación (workbox-build → glob/minimatch), sin corrección compatible todavía: aceptadas y vigiladas.

## 0.1.0 — app 0.1.0 · contenido 0.1.0 · Master 1.1 — 2026-12-11 — VERSIÓN DE PRUEBA CON PAREJAS
Aprobada por Alexis para la validación con 5–10 parejas (docs/PLAN_DE_PRUEBAS.md). Durante la prueba solo se aceptan correcciones críticas (P0), registradas con versión y fecha.
- Contenido 0.1.0: 30 preguntas + 10 reflexiones (ChatGPT, revisión Gemini). PAR-C-000001 y PAR-C-000010 neutralizadas en género (revisión 2).
- Importador: frena si un texto con coma quedó sin comillas (antes podía partir la fila).
- Pruebas: 49 unitarias + 57 E2E (Android Chrome, iPhone Safari, Firefox).

## Contenido 0.1.0-rc2 — 2026-12-11
- Revisión editorial (Gemini), correcciones menores con mismo ID y revisión +1: PAR-000014 («en pareja», neutro en género), PAR-000025 («ocupe», rioplatense), PAR-C-000005 («rato compartido», neutro en género).

## 0.1.0-mvp.9 — 2026-12-11
- Feedback: aviso de privacidad junto al comentario libre (Plan de pruebas §7).
- docs/PLAN_DE_PRUEBAS.md (versión 1.0, ChatGPT).

## 0.1.0-mvp.8 — 2026-12-11 — correcciones de la auditoría de Gemini
- Pestañas: al pasar a la caché del navegador (pagehide persisted) ya no se libera la propiedad; evita que el propio usuario quede bloqueado al volver en móviles.
- Manual: el selector de nivel deshabilita niveles sin preguntas y avisa cuando un nivel ya se jugó entero.
- Retomar: se aplica en el acto, sin bloquear toques inmediatos; se guarda en segundo plano.
- Indicador offline: ya no queda en «Preparando…» tras una recarga forzada con el service worker activo.
- Falla de guardado: se avisa una sola vez por sesión (las favoritas avisan siempre).
- Motor: el cambio de nivel solo se acepta con la pregunta en pantalla.
- Accesibilidad: «Siguiente pregunta» bloqueado anuncia «Disponible en unos segundos».
- Pruebas: 48 unitarias + 57 E2E (19 × 3 navegadores).

## Documentos — 2026-12-11
- PRESENTES_MASTER.md 1.0 → 1.1: incorpora las 8 decisiones aprobadas (ver su sección «Cambios 1.0 → 1.1»).

## 0.1.0-mvp.7 — contenido 0.1.0-rc1 — 2026-12-11
- Contenido candidato (ChatGPT): 30 preguntas (10 por nivel) y 10 reflexiones, importado con `--reemplazar-provisorio` (IDs PAR-000001… y PAR-C-000001…). Pendiente revisión editorial (Gemini).
- Cierre: tamaño de la reflexión adaptado al largo y al ancho; botones en una línea en pantallas de 320 px.

## 0.1.0-mvp.6 — 2026-12-11
- E2E en tres motores: Android Chrome (Pixel 7), iPhone Safari (WebKit, iPhone 14) y Firefox: 57 pruebas (19 × 3), todas OK. CI corre los tres.
- Prueba «sin almacenamiento» ajustada para Safari (también expone `webkitIndexedDB`).

## 0.1.0-mvp.5 — 2026-12-11
- Decisiones aprobadas aplicadas (ROADMAP): «Jugador 1/2»; bloqueo de 3 s se reinicia al retomar; importador `--reemplazar-provisorio` para numerar el definitivo desde 000001.
- Lista de espera en «Quiero saber más» (email por mazo) y pantalla de feedback (Información → «Cuéntennos cómo les fue», o link directo `/#feedback`), con Netlify Forms. Requieren conexión; nunca envían nombres, preguntas ni historial (comprobado en pruebas).
- Netlify: tipo correcto del manifiesto. E2E contra sitios publicados con `BASE_URL`.
- Pruebas: 47 unitarias + 19 E2E (formularios y auditoría axe de las pantallas nuevas).

## 0.1.0-mvp.4 — 2026-12-11
- Pruebas de errores (8 E2E): sin IndexedDB (modo temporal), cuota llena en pleno juego, encuentro dañado (3 variantes), compartir no soportado / con error / cancelado (y la imagen no lleva datos personales).
- Encuentro guardado validado con Zod: un estado incompleto se descarta como dañado en vez de romper la pantalla.
- Migraciones: ensayo v1→v2 con datos reales, pestaña vieja abierta y rollback de hosting (3 pruebas); procedimiento en docs/MIGRACIONES.md.
- Rendimiento: splash estático en el HTML con la P real de DM Serif (primer pintado 2,1 s → 0,8 s en 4G lento). Lighthouse móvil: rendimiento 98, accesibilidad 100, buenas prácticas 100. Favicon con la P real.
- Guías: docs/GUIA_QA.md (auditoría y formato de bugs) y docs/ENTREGABLES_DISENO_Y_CONTENIDO.md (archivos y decisiones de diseño/contenido).

## 0.1.0-mvp.3 — 2026-12-11
- Accesibilidad: auditoría axe WCAG 2.1 AA sin violaciones en todas las pantallas (prueba E2E); bordes de controles con gris cálido oscurecido #8C8882 (3,3:1, WCAG 1.4.11); filtros de 44 px; foco al título de cada pantalla nueva para lectores de pantalla; turno de la transición como título; nivel no interactivo fuera del modo manual.
- Splash provisorio P → presentes (2 s; 0,7 s con movimiento reducido; se saltea con un toque).
- Pantalla Información: versión de app y contenido, privacidad y aviso de borrado de datos.
- Preguntas largas: scroll solo del área de la pregunta, sin achicar la letra; horizontal usable; nombres largos sin cortes a mitad de palabra.
- Importador de contenido desde planilla CSV (`npm run content:import`) y exportador (`content:export`), con reglas de IDs AT-18/19 y 6 pruebas.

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
