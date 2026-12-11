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

- **Para liberar dispositivos o corregir un email mal escrito en una compra,** pedírselo a Claude con el número de pedido. La herramienta interna está en el plan (docs/ACCESO_PAGO.md §9).
- **Netlify → Logs → Functions** muestra cada aviso recibido. Nunca muestra emails ni claves.
