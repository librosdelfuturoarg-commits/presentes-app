# Acceso pago — guía de configuración (para Alexis)

Se hace **una sola vez**, cuando la rama `feature/acceso-pago` esté integrada y la tienda de Presentes creada en Impultienda. Lleva unos 15 minutos.

## 1. Claves secretas en Netlify

En Netlify, proyecto correspondiente (primero `presentes-pruebas`, después el de producción) → **Project configuration → Environment variables → Add a variable**. Crear estas cuatro, marcadas como secretas:

| Variable | Qué poner | Importante |
|---|---|---|
| `ACCESS_SECRET` | Una clave larga al azar (64 caracteres o más). Generarla con un gestor de contraseñas. | Si se cambia, todos los dispositivos tienen que volver a activar. |
| `EMAIL_PEPPER` | Otra clave larga al azar, **distinta** de la anterior. | **No cambiarla nunca** después de la primera venta: las compras ya registradas dejarían de reconocer los emails. |
| `IMPULTIENDA_WEBHOOK_TOKEN` | El **token** del endpoint (paso 2). | — |
| `IMPULTIENDA_WEBHOOK_SECRET` | La **clave de firma** del endpoint (paso 2). | — |

No pegar estas claves en chats, documentos ni en el código. Después de cargarlas: **Deploys → Trigger deploy → Deploy site**.

## 2. Webhook en Impultienda

1. Impultienda → **Configuraciones → Webhooks → Agregar endpoint**.
2. **URL de notificaciones:** `https://presentes-pruebas.netlify.app/api/impultienda`. Para producción se agrega otro endpoint con `https://app.presentes.com.ar/api/impultienda`.
3. **Tienda:** solo la de Presentes.
4. **Eventos:** marcar solo **Pago confirmado**, **Reembolso** y **Contracargo**.
5. Desplegar el endpoint, copiar el **token** y la **clave de firma**, y cargarlos en Netlify (paso 1).

## 3. Producto → mazo

Pasarle a Claude el **id del producto** «Parejas» de la tienda de Presentes. Claude lo carga en `server/productos.json`. Mientras no esté cargado, las compras se registran pero no habilitan mazos.

## 4. Prueba

1. En el endpoint, tocar **Probar → Enviar evento de prueba**, con el producto real y un email propio. Pasarle a Claude lo que respondió el servidor. Con esto se confirma el formato de la firma (pendiente en docs/ACCESO_PAGO.md §2).
2. Hacer **una compra real** y activar con ese email y número de pedido en dos celulares. El tercero tiene que ser rechazado.
3. **Reembolsar** la compra desde Impultienda y comprobar que el acceso se revoca.

## Soporte

### Pantalla de administración (`#admin`)

Sirve para ayudar a un comprador (o para destrabar las compras de prueba) sin tocar Netlify Blobs a mano. Solo actúa sobre la compra del número de pedido indicado y nunca toca los datos del juego, que viven en cada dispositivo.

**Configuración (una sola vez):** en Netlify, proyecto **app.presentes.com.ar** → **Project configuration → Environment variables → Add a variable**:

| Variable | Qué poner | Importante |
|---|---|---|
| `ADMIN_SECRET` | Una clave larga al azar (32 caracteres o más; mínimo 16). Generarla con un gestor de contraseñas y guardarla ahí. | Es la clave para entrar a la administración. Si falta, la administración queda apagada. |

Marcarla como secreta, con el alcance de Functions, y después **Deploys → Trigger deploy → Deploy site**. No pegarla en chats, documentos ni en el código.

**Uso:** abrir `https://app.presentes.com.ar/#admin`, escribir la clave y el número de pedido. El email es opcional: si se completa, la pantalla dice si coincide con el de la compra (útil cuando alguien no puede activar).

- **Ver estado:** si la compra está activa, reembolsada o en contracargo, qué mazos incluye y cuántos dispositivos la activaron (máximo 4), con fechas.
- **Liberar dispositivos:** vacía la lista de dispositivos de ese pedido, para que se pueda activar de nuevo (por ejemplo, alguien que cambió de celular). Los dispositivos que ya la tenían vuelven a la muestra gratis en su próximo control (hasta 7 días) y tienen que activarla otra vez. **Sus favoritas, historial y nombres no se borran:** reaparecen al volver a activar. Las demás compras de esa persona (otros pedidos) no se tocan.
- **Borrar el freno de intentos:** si alguien probó muchas veces con datos incorrectos y quedó frenado, reinicia el contador de ese pedido.
- **Registrar una compra a mano:** para cuando alguien pagó pero no puede activar porque el aviso de Impultienda no llegó (al tocar «Ver estado» dice que no hay compra con ese pedido). Primero verificar en Impultienda que la compra está **pagada** y el email exacto. Pide número de pedido y email; registra la compra del mazo Parejas, activa y sin dispositivos. No pisa una compra existente. Si después llega el aviso de Impultienda, se suma; si hay reembolso, se revoca igual.

La clave se usa solo mientras la pantalla está abierta: no se guarda en el dispositivo. Después de 10 claves incorrectas desde la misma conexión, la administración se frena por una hora.

### Respaldo de las compras

- **Automático:** todos los días una función programada copia el registro de compras al depósito «presentes-respaldos» de Netlify Blobs. Se conservan los últimos 30 días. En Netlify → Logs → Functions → `respaldo` se ve cada copia.
- **Manual (recomendado una vez por semana):** en `#admin` → **Descargar respaldo**. Baja un archivo `presentes-compras-AAAA-MM-DD.json`. Guardarlo en un lugar privado fuera de Netlify (por ejemplo, Google Drive). No incluye emails en claro, solo el hash.
- **Restaurar:** en `#admin` → **Ver copias automáticas** → **Restaurar**, o **Restaurar desde un archivo**. Cada pedido del respaldo vuelve a su estado de ese momento (estado, mazos y dispositivos); las compras registradas después se conservan. Antes de restaurar se guarda una copia del estado actual en el mismo depósito, por si hay que deshacerlo.
- **Cuándo restaurar:** solo si el registro se dañó (por ejemplo, compras que desaparecieron o cambiaron de estado sin reembolso). Ojo: restaurar también devuelve reembolsos y liberaciones posteriores al respaldo a su estado anterior en esos pedidos.

### Otros

- **Para corregir un email mal escrito en una compra,** pedírselo a Claude con el número de pedido (todavía no está en la pantalla de administración).
- **Revisar las entregas del webhook** en Impultienda (Configuraciones → Webhooks) los primeros días después del lanzamiento: si alguna falla, registrar esa compra a mano.
- **Netlify → Logs → Functions** muestra cada aviso recibido. Nunca muestra emails ni claves.
