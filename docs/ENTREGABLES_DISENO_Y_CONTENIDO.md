# Entregables de diseño y contenido — PRESENTES 0.1 (para ChatGPT / producto)

Todo lo que se entregue en este formato se integra sin reinterpretar.

## 1. Contenido (bloquea la prueba con parejas)
- Planillas `content/plantillas/preguntas.csv` y `reflexiones.csv` (instrucciones en `content/plantillas/LEEME.md`).
- 10 preguntas activas por nivel (Descubrir, Acercarnos, Profundizar) y 10 reflexiones.
- Decidir antes: ¿reusan IDs PAR-000001–030 o arrancan en 031? (ROADMAP, decisión 4).

## 2. Logo e isotipo
| Archivo | Formato | Uso |
|---|---|---|
| `logo-presentes.svg` | SVG, texto convertido a trazos, fondo transparente | Bienvenida, encabezados, imagen para compartir |
| `logo-presentes-blanco.svg` | ídem, en blanco (incluye los puntos) | Transición |
| `logo-presentes-crema.svg` | ídem, crema con puntos amarillos | Cierre |
| `isotipo-p.svg` | SVG, P amarilla, cuadrado, sin márgenes | Splash, favicon |
| `icono-app-1024.png` | PNG 1024×1024, P sobre crema, sin transparencia, con margen de seguridad del 20 % | Íconos de la app (se generan 192, 512, maskable y Apple) |

Indicar la posición exacta de los dos puntos amarillos respecto de la palabra.

## 3. Decisiones visuales pendientes
1. Contraste del texto blanco sobre amarillo en la transición: hoy 1,5:1, WCAG AA pide 4,5:1 (texto chico) o 3:1 (grande). Opciones: texto azul o negro azulado, amarillo más oscuro solo detrás del texto, o aceptar la excepción formalmente.
2. Azul oscuro exacto del cierre (hoy #17205A provisorio).
3. Bordes de controles en gris cálido oscurecido #8C8882 en vez de #C8C3BA (ROADMAP, decisión 6).
4. Animación del splash (hoy provisoria: P → presentes en 2 s).

## 4. Referencias de pantallas
- Una imagen por pantalla a 390×844 (o el tamaño original), nombrada como la pantalla: bienvenida, seleccion, configuracion, transicion, carta, cierre, favoritas, compartida, informacion, recuperar, otra-pestaña, panel-agotamiento, confirmar-final.
- Marcar cuáles son **finales** y cuáles **propuesta**. Sobre las finales se ajusta al píxel; sobre las propuestas solo se corrigen desvíos claros.
- Si hay medidas (tamaños de letra, márgenes), anotarlas sobre la imagen.

## 5. Textos de interfaz
Revisar `src/screens/*.tsx` o pedir la lista de textos. Cambios de texto: lista «texto actual → texto nuevo».
