# PRESENTES — Acceso pago: plan comercial mínimo y diseño técnico

Versión documental 1.0 · 11/12/2026 · **Estado: aprobado por Alexis (11/12/2026)** · Complementa al Master 1.1 (AT-79 a AT-92).

Este documento no se implementa en la 0.1.0 que prueban las parejas. Se desarrolla en una rama aparte y entra recién con aprobación explícita, junto con la actualización del Master a 1.2.

## 1. Decisiones aprobadas (11/12/2026)

1. **Venta por Impultienda.** El comprador accede con el **email de su compra + número de pedido**. No hay códigos ni mails propios.
2. **Hasta 4 dispositivos por compra** (subido de 2 a 4 el 14/12/2026: el navegador interno de Instagram/Facebook y la app instalada en iPhone guardan aparte y cuentan como dispositivos distintos).
3. **Muestra gratis:** quien no compró puede jugar una muestra corta (propuesta: 5 preguntas de Descubrir del mazo Parejas).
4. **Almacenamiento de los accesos: Netlify Blobs** (mismo hosting, gratis a esta escala). Supabase queda como opción futura si el catálogo y las licencias crecen (AT-80).
5. **La tienda de Presentes en Impultienda la crea Alexis.**

## 2. Lo que se confirmó de Impultienda

- Webhooks salientes (plan Max, el de la cuenta): eventos «Pago confirmado» (`order.approved`), «Reembolso» (`order.refunded`) y «Contracargo» (`order.chargeback`), entre otros. Cada aviso es un POST firmado, con token y clave de firma por endpoint, y reintentos durante unas 32 horas. Trae email del comprador, número de orden, productos (cada uno con su identificador; order bumps dentro del mismo aviso; upsells post-compra en aviso propio con la orden original) y marca de prueba.
- Botón «Enviar prueba» por endpoint: manda un pago confirmado firmado y marcado como prueba, con un producto real o ficticio y el email que se elija. No existen órdenes de prueba en el checkout.
- No hay API pública para consultar ventas. El mail de entrega y el link de entrega no se personalizan por comprador.
- **A confirmar al implementar:** el nombre del header de la firma y el algoritmo exacto. La documentación pública (impultienda.ar/docs/webhooks) no se pudo leer desde Claude. Se confirma con un evento de «Enviar prueba», o pegando la sección de firma de esa página.

## 3. Experiencia del comprador

1. Compra Presentes en el checkout de Impultienda.
2. Recibe el mail de entrega de Impultienda. El producto entregado es un link **igual para todos**: `https://app.presentes.com.ar/#activar`. La descripción del producto y la página de agradecimiento indican: «Entrá con el email de tu compra y tu número de pedido».
3. En la app, la pantalla **Activar Presentes** pide email y número de pedido. Con conexión, se valida en segundos, se descarga el mazo y queda en el dispositivo.
4. Desde ahí juega como hoy, también sin conexión.
5. En otro celular o navegador repite lo mismo, hasta 4. El quinto recibe el mensaje «Esta compra ya se activó en 4 dispositivos» y el contacto de soporte. Si la pantalla Activar se abre dentro de Instagram, Facebook, Messenger o TikTok, avisa que la abran en su navegador (en Android, con un botón «Abrir en Chrome»), y deja activar igual.
6. Sin compra, en la selección de mazos ve **Parejas · Muestra gratis** (5 preguntas) y el botón para comprar.

Mensajes de error, cercanos y sin códigos técnicos:
- Datos que no coinciden.
- Compra todavía no confirmada (por ejemplo, pago con voucher pendiente).
- Límite de dispositivos.
- Sin conexión: «Para activar necesitan conexión».
- Compra reembolsada.

## 4. Arquitectura

```
Impultienda ──(webhook firmado)──► /api/impultienda   ─┐
                                                       ├─► Netlify Blobs «compras»
App ──(email + pedido + dispositivo)──► /api/activar  ─┤   (estado de cada compra)
App ──(token)──► /api/mazo  → contenido del mazo pago   │
App ──(token, cada 7 días con conexión)──► /api/estado ─┘
```

- **Netlify Functions** en el mismo repo (`netlify/functions/`). Sin servidores propios ni costo extra a esta escala (AT-78).
- **Contenido pago fuera del build público** (AT-85). Las preguntas del mazo pago viven junto a las funciones y solo salen por `/api/mazo` con un token válido. El build público lleva solo la muestra gratis.
- **En el dispositivo**, el mazo descargado y el token se guardan en IndexedDB (la tabla `content`, que ya existe, y `settings`). El juego, los modos, las favoritas y el historial no cambian.

### 4.1 Endpoints

| Endpoint | Quién lo llama | Qué hace |
|---|---|---|
| `POST /api/impultienda` | Impultienda | Verifica firma y token. Es idempotente por id de evento. `order.approved` crea o activa la compra y mapea productos a mazos. `order.refunded` y `order.chargeback` la revocan. Responde 200 rápido. |
| `POST /api/activar` | App | Recibe `{email, pedido, dispositivo}`. Coteja con la compra, registra el dispositivo (máximo 2; el mismo dispositivo puede reactivar) y devuelve un token firmado con los mazos habilitados. Limita intentos. |
| `GET /api/mazo?id=…` | App | Con un token válido y una compra activa, devuelve el contenido validado del mazo (mismo formato JSON que hoy). |
| `GET /api/estado` | App | Revalidación silenciosa: devuelve si la compra sigue activa y qué mazos habilita. |

### 4.2 Datos guardados (mínimos, AT-84 y AT-90)

Clave: número de pedido. Valor:

```json
{ "emailHash": "hmac-sha256(email normalizado)", "mazos": ["parejas-soft"], "productos": ["<id Impultienda>"],
  "estado": "activa | reembolsada | contracargo", "dispositivos": [{ "id": "<uuid aleatorio>", "alta": "…", "ultimo": "…" }],
  "prueba": false, "creada": "…", "eventos": ["<id de evento>"] }
```

- **No se guarda el email en claro**, solo un hash con clave secreta, que alcanza para cotejar. No se guardan nombre, teléfono, UTMs ni datos de pago.
- El id de dispositivo es un UUID aleatorio generado por la app. No hay huella del dispositivo ni identificación invasiva (AT-84).
- Datos comerciales separados de los del juego (AT-90). Nada del juego sale del dispositivo (AT-50).

### 4.3 Seguridad

- **Secretos solo en variables de entorno de Netlify**, nunca en el frontend ni con `VITE_`:
  - `IMPULTIENDA_WEBHOOK_TOKEN` y `IMPULTIENDA_WEBHOOK_SECRET`, copiados del endpoint en Impultienda;
  - `ACCESS_SECRET`, que firma los tokens;
  - `EMAIL_PEPPER`, la clave del hash de los emails.
- **Token de acceso:** HMAC-SHA256 con pedido, mazos, dispositivo y fecha. Sin vencimiento duro offline; se revalida con conexión.
- **Límite de intentos** de activación por pedido y por IP, para que no se puedan probar emails al azar.
- **Mapeo producto → mazo** en un archivo de configuración versionado. Un producto que no está mapeado no habilita nada y se registra para revisión.

### 4.4 Offline y revocación

- Una vez activado, el mazo funciona sin conexión indefinidamente (AT-86).
- **Revalidación:** cada 7 días, con conexión y fuera de un encuentro. Si la compra fue reembolsada o tuvo contracargo, el mazo pago se quita del dispositivo al cerrar el encuentro en curso, y favoritas e historial se conservan.
- **Riesgos aceptados** (Master §6):
  - la revocación no es inmediata sin conexión;
  - el contenido descargado puede extraerse con conocimientos técnicos, porque no es DRM.

## 5. Muestra gratis

- La muestra son 5 preguntas de Descubrir del mismo mazo Parejas, con sus mismos IDs. Si después compran, el historial y las favoritas siguen sirviendo.
- **Se juega con las reglas de siempre:** turnos, transición y reflexión de cierre.
- **Al agotarse las 5:** en lugar de ofrecer «volver a empezar», ofrece «Comprar el mazo completo» o finalizar.
- **Cuáles son las 5:** las elige Alexis.

## 6. Cambios necesarios en el Master (para la 1.2)

- **AT-92:** pasa a permitir backend comercial mínimo, acceso pago y licencias por compra en la versión que incorpore esto. Se mantienen fuera los pagos propios y el panel administrativo.
- **Decisión 5 de la 1.1 (contenido dentro de la app):** pasa a valer solo para la muestra gratis. El mazo pago se descarga tras validar el acceso y se guarda en IndexedDB.
- **AT-83 (códigos validados en servidor):** se cumple con email + número de pedido validados en servidor, sin códigos.
- **AT-80:** se empieza con Netlify Blobs. Supabase sigue como candidato futuro.
- **Nuevas reglas:**
  - 4 dispositivos por compra;
  - muestra gratis de 5 preguntas;
  - revalidación cada 7 días;
  - revocación por reembolso o contracargo;
  - mensajes de la pantalla Activar.

## 7. Qué tiene que hacer Alexis (cuando toque)

1. **Crear la tienda o checkout de Presentes en Impultienda**, con el producto «Parejas» y su precio. Como entrega, cargar el link `https://app.presentes.com.ar/#activar`. En la descripción y en la página de agradecimiento, la instrucción de activación.
2. **Configurar el webhook:** en Configuraciones → Webhooks, agregar un endpoint con la URL que dé el deploy, solo para la tienda de Presentes, con los eventos Pago confirmado, Reembolso y Contracargo. Copiar el token y la clave de firma en las variables de entorno de Netlify, con la guía paso a paso que se va a entregar.
3. **Elegir las 5 preguntas de la muestra.**
4. **Definir el email de soporte** para casos de límite de dispositivos o de email mal escrito en la compra.
5. **Hacer una compra real de verificación**, porque no existen órdenes de prueba, y después reembolsarla para probar la revocación.

## 8. Plan de implementación (rama aparte; no toca la versión de prueba)

1. **Servidor:** Functions, Blobs, webhook (con un evento real de «Enviar prueba» para fijar la firma), activación, mazo y estado. Pruebas automáticas de firma, idempotencia, límite de dispositivos, revocación e intentos.
2. **App:**
   - capa de acceso desacoplada (AT-82);
   - pantalla Activar;
   - muestra gratis;
   - descarga y guardado del mazo;
   - revalidación;
   - mensajes de error.

   Pruebas en los tres navegadores con las funciones simuladas.
3. **Integración real** en el sitio de pruebas: «Enviar prueba» y una compra real reembolsada.
4. **Master 1.2, tu aprobación y producción.**

Estimación orientativa: 2 o 3 sesiones de trabajo más la integración. No es un compromiso.

## 9. Pendientes de este documento

- Formato exacto de la firma del webhook (se confirma en la fase 1).
- Las 5 preguntas de la muestra, el precio y el email de soporte (Alexis).
- Recuperación cuando el comprador escribió mal su email en la compra: se propone resolverla por soporte manual, con una herramienta interna para reasignar el email o liberar dispositivos.
