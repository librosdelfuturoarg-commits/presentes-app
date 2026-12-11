# PRESENTES — Documento maestro

Versión documental 1.0 · 10/12/2026 · Objetivo: aplicación 0.1.0 (Parejas Soft).

**Estado:** definición funcional y arquitectura aprobadas; implementación pendiente. Este documento reúne las decisiones disponibles en la conversación y su contexto histórico; no sustituye las imágenes originales ni certifica pruebas. Prioridad actual: velocidad, primera versión jugable, sin más planificación redundante.

## 1. Marca y producto

PRESENTES ® — Vínculos | Conexión | Experiencias. Un universo de excusas para contarnos historias. Siempre hay algo más por descubrir.

Marca de experiencias y herramientas para fortalecer vínculos mediante conversaciones, descubrimiento y momentos compartidos. No limitar la marca a cartas ni a desconectarse de pantallas. Tono cálido, cercano, humano, español rioplatense; evitar romanticismo vacío. Identidad editorial contemporánea con toques lúdicos, marca protagonista. Instagram: @presentes______ (nombre: PRESENTES ®️ vínculos | conexión | experiencias). Landing www.presentes.com.ar; juego app.presentes.com.ar; hosting Netlify, dominio DonWeb. Producto digital primero, físico después. Parejas Soft es el primer mazo; Familia/niños, Mamá y Papá, Abuelas y abuelos, Amigos y Nido (embarazo y primeros años) son líneas futuras, no jugables todavía. Nombres definitivos del catálogo futuro a confirmar si difieren entre referencias. No se han definido precios ni licencias comerciales.

## 2. Identidad visual y experiencia

- Minimalismo editorial cálido, sofisticado, mucho espacio negativo. Sin sombras, degradados, ondas, destellos, rayitas radiales ni adornos tipo IA. Sin modo oscuro, sonidos ni vibraciones.
- Logotipo de app: presentes en minúsculas, DM Serif Display, dos puntos amarillos; sin ® en app. Isotipo P amarillo. Centrado arriba, grande en bienvenida, pequeño en juego. La referencia visual más reciente aprobada manda sobre descripciones anteriores.
- Paleta: crema #FFF8ED, azul #2346BE, amarillo #FFCA48, coral #FF7859, negro azulado #101521, gris cálido #C8C3BA. Sin lavanda; verde solo funcional. Descubrir amarillo, Acercarnos coral, Profundizar azul; color más texto, sin símbolos de nivel.
- DM Serif Display Regular e Italic 400 para preguntas y textos editoriales; DM Sans para interfaz, botones semibold. Preguntas alineadas a izquierda, sin énfasis arbitrario. Comillas grandes expresivas, recortables y de baja opacidad cuando son fondo; globos secundarios; subrayados amarillos selectivos.
- Botones cápsula, secundarios de texto, acciones circulares delineadas, iconos Lucide (heart, share-2 como referencia; no sustituir icono aprobado silenciosamente). Márgenes 24px, ancho escritorio máximo 480px, espaciado base 8px, contenedores radio 8px, controles táctiles mínimo 44px. Sin navegación inferior. Scroll natural. WCAG AA, lectores de pantalla, movimiento reducido.
- Splash P → presentes, unos 2 segundos; animación definitiva pendiente. Animaciones suaves 300–500 ms como referencia, sin bloquear desarrollo por animación líquida.

### Pantallas y referencias

| Pantalla | Especificación visual |
|---|---|
| Bienvenida | Crema, logo grande, «Un ratito para estar presentes.», «Activen el modo «No molestar», acomódense y compartan algunas historias.», botón Comenzar. |
| Selección | «Elijan su próximo encuentro.» Parejas activo azul con botón amarillo; futuros mazos delineados, Próximamente, Quiero saber más; acceso Nuestras favoritas. Sin mensaje de descuento. |
| Configuración | «Configuren su encuentro.» / «¿Cómo se llaman?» o «Anoten sus nombres» según referencia definitiva; dos campos, cuatro modos, opciones condicionales, Comenzar encuentro y volver. |
| Carta maestra | Referencia final image(5).webp: crema, logo pequeño centrado, turno arriba izquierda «Le toca a Sofía», nombre en negrita y subrayado amarillo, comillas amarillas pálidas recortadas arriba derecha, pregunta serif grande desde aproximadamente 29% de altura, espacio libre, nivel y tres acciones circulares cerca del 81%, botón azul «Siguiente pregunta», «Finalizar encuentro» subrayado abajo. Base visual para todo lo demás. |
| Transición | Fondo amarillo, logo blanco con puntos blancos, comillas claras recortadas, «Es el turno de» blanco y nombre serif grande blanco subrayado coral, botón azul «Continuar →». Sin instrucción de pasar celular. Animación líquida futura desde puntos del logo. Contraste blanco/amarillo insuficiente: resolver con aprobación, no cambiar silenciosamente. |
| Cierre | Fondo azul oscuro (tono exacto pendiente), logo crema y puntos amarillos, comillas amarillas grandes recortadas izquierda, reflexión serif crema centrada, «Siempre hay algo más por descubrir.» en cursiva, botón amarillo «Hasta el próximo encuentro». Sin enlace visible de feedback en referencia. |
| Favoritas | «Nuestras favoritas», filtros Todas/Descubrir/Acercarnos/Profundizar, tarjetas delineadas, preguntas completas DM Sans, comillas por color, compartir y quitar corazón, recientes primero, estado vacío y Volver. |
| Compartida | 9:16 crema, logo centrado arriba, pregunta serif izquierda, sin nombres, turno, categoría ni ilustración individual; pie izquierda UN UNIVERSO DE EXCUSAS PARA CONTARNOS HISTORIAS, derecha www.presentes.com.ar; sin línea ni marco. |

Diseño pausado por decisión del responsable. Carta, transición y cierre tienen referencias finales explícitas; otras pantallas tienen propuestas o archivos de referencia con ajustes pendientes. No reinterpretar imágenes. Este Markdown describe las referencias, no incorpora los archivos gráficos originales.

## 3. Especificación funcional consolidada

### Acceso y configuración
- Bienvenida en cada nuevo acceso; instalación PWA opcional, sin interrupciones. Catálogo futuro visible con lista de espera online.
- Sin login. Dos personas juntas, un mismo celular. Nombres opcionales: ambos completos o ambos vacíos, recortar espacios, máximo 25 caracteres, iguales permitidos con diferenciación numerada. Recordar nombres editables, no recordar ni preseleccionar modo.
- Cuatro modos: Nivel fijo (nivel elegido durante todo el encuentro); Progresivo (Descubrir → Acercarnos → Profundizar, intervalo 1–10, inicial 5); Aleatorio total (nivel aleatorio distinto del anterior si hay alternativas); Manual (nivel inicial y cambio tocando categoría, efectivo en próxima pregunta).
- Progresivo: tras recorrer tres niveles, «Completaron el encuentro de hoy. ¿Quieren continuar o lo damos por finalizado?». Continuar reinicia desde Descubrir y repite mensaje cada ciclo completo; finalizar desde ese mensaje va directamente a reflexión. Agotamiento anticipado permite avanzar previa aceptación o repetir.

### Juego y cierre
- Primer jugador aleatorio; turnos alternados con nombres. Transición antes de cada pregunta, incluida primera, con Continuar. Siguiente bloqueado 3 segundos desde visualización efectiva; evitar doble toque. Mantener pantalla encendida cuando sea posible.
- Preguntas aleatorias, priorizar nunca mostradas en dispositivo; no repetir dentro del encuentro salvo agotamiento y aceptación expresa. Registrar mostrada al visualizar y jugada al avanzar o finalizar. No pases, swipe, volver atrás, duración obligatoria, puntuaciones ni ganadores. Sin indicador general de progreso (referencia progresivo según especificación).
- Nivel fijo agotado: repetir o finalizar. Manual: cambiar nivel o repetir; finalizar disponible. Aleatorio: otro nivel disponible automáticamente, mismo nivel consecutivo si único. Mazo agotado: nuevo ciclo autorizado o finalizar. No borrar historial al reiniciar ciclo. Nivel vacío: informar y ofrecer opciones compatibles.
- Guardar encuentro automáticamente; al reabrir ofrecer recuperar exactamente pantalla/pregunta/turno o iniciar nuevo con confirmación de descarte. Sin vencimiento. Un encuentro activo por contexto de almacenamiento. Proteger salida accidental del navegador cuando sea posible.
- Finalizar con confirmación (excepto desde mensaje progresivo), incluso sin avanzar cartas. Reflexión aleatoria independiente del nivel, sin repetir hasta agotar banco, luego reiniciar ciclo. Si banco inválido/vacío por error, solo frase de cierre. Al completar cierre regresar a selección.

### Favoritas, compartir, accesibilidad
- Corazón inmediato, sin confirmación ni duplicados; colección por dispositivo, estado visible; eliminar desde lista con deshacer 5 segundos. Lectura completa en listado, filtros por nivel y futuros mazos, recientes primero, estado vacío, sin máximo artificial. Reflexiones no son favoritas ni compartibles.
- Compartir cualquier pregunta desde carta o favoritas: vista previa, menú nativo, imagen local sin información personal. Solo online; sin descarga PNG ni fallback de descarga; incompatibilidad o error informado, permitir reintentar si procede. Cancelar no cambia juego. Sin ilustraciones individuales.
- Aa: pequeño/medio/grande, medio inicial por encuentro, cambio inmediato, conservar al recuperar. Preguntas largas: scroll del área sin reducir tamaño elegido. Imagen compartida con tipografía adaptativa independiente. Vertical prioritario, horizontal usable, lectores de pantalla y movimiento reducido.

### Datos, errores y offline
- Guardar nombres, favoritas, historial de preguntas y reflexiones, encuentro activo. No almacenar respuestas, conversaciones o grabaciones. Sin historial de encuentros visible, sincronización, botón borrar todo, exportación ni respaldo de datos del jugador. Advertir que borrar datos del navegador puede eliminar historial/favoritas.
- Primera apertura online, preparar todos los recursos y preguntas; informar preparación incompleta. Cuatro modos, favoritas y recuperación offline; compartir/lista de espera requieren conexión. No alertar pérdida de conexión durante juego; recuperar servicios al reconectar.
- Instalación discreta desde selección cuando disponible, ocultar si instalada, no insistir si rechazada, sin instrucciones manuales iPhone. Actualizaciones fuera de encuentro, conservar datos, versión visible en información.
- Error de mazo: reintentar; pregunta inválida: excluir; error favorita: informar sin corazón falsamente activo; error compartir: informar/reintentar; almacenamiento no disponible: modo temporal con advertencia; encuentro dañado: permitir nuevo sin borrar otros datos; actualización fallida: conservar última funcional cuando posible; evitar escrituras simultáneas entre pestañas. Mensajes cercanos sin códigos técnicos.

### Contenido y validación
- Mazos independientes, no ediciones de un mismo mazo; niveles y modos configurables por mazo, estados desarrollo/próximamente/publicado/desactivado; historial separado, ampliaciones sin reinicio.
- Pregunta con ID permanente, un nivel, etiquetas internas múltiples, tipo, estado editorial borrador/revisión/aprobada/activa/archivada, idioma es-AR inicial. Corrección menor conserva ID; cambio de sentido crea otro. Retirada elimina referencias locales de favoritas e historial al actualizar; ID no reutilizable. Sin ilustraciones asociadas. Reflexiones separadas por mazo.
- 30 preguntas reales (10 por nivel) y 10 reflexiones para 0.1; no esperar banco comercial completo. Banco independiente del código. Selección exacta pendiente; no presentar ejemplos como selección definitiva.
- Pruebas internas y luego 5–10 parejas sin explicación detallada previa; feedback voluntario sobre conversaciones generadas, facilidad, modos, ritmo, frustraciones, intención de reutilizar/recomendar/pagar. Nunca pedir respuestas privadas. Priorizar correcciones antes de nuevas funciones; decidir 0.2 tras resultados.

## 4. Arquitectura técnica 1.0 — registro de las 92 resoluciones aprobadas

### 4.1 Tecnologías
- AT-01. React + Vite + TypeScript.
- AT-02. CSS propio, respetar Design System sin bibliotecas visuales condicionantes.
- AT-03. Zustand para estado del encuentro.
- AT-04. IndexedDB mediante Dexie.
- AT-05. Sin backend propio para juego 0.1; preparado para incorporarlo.
- AT-06. Netlify y app.presentes.com.ar.
### 4.2 Proyecto
- AT-07. Separar interfaz, motor, estado, almacenamiento, contenido y servicios.
- AT-08. Componentes visuales reutilizables según Design System.
- AT-09. GitHub privado como fuente principal de código y documentación.
- AT-10. develop pruebas, main producción, conectadas a Netlify.
- AT-11. Documentos maestros Markdown en repositorio (este archivo los consolida por solicitud posterior).
- AT-12. AGENTS.md, README.md, CHANGELOG.md, ROADMAP.md.
- AT-13. Tres números de versión; separar versiones app, contenido y documentos.
- AT-14. Pruebas automatizadas motor, persistencia y flujos críticos desde 0.1.
### 4.3 Datos
- AT-15. Separar contenido de datos de jugadores.
- AT-16. JSON versionado para mazos, niveles, preguntas y reflexiones.
- AT-17. Configurar niveles, modos y cantidad de jugadores por mazo; inicialmente solo dos.
- AT-18. IDs alfanuméricos con prefijo por mazo y numeración correlativa, nunca reutilizados.
- AT-19. Revisión numérica; conservar ID en correcciones menores, nuevo ID en cambios sustanciales.
- AT-20. Tablas independientes para preferencias, favoritas, historial preguntas, historial cierre, encuentro activo, contenido y metadatos.
- AT-21. Favoritas e historial referencian IDs, no duplican textos.
- AT-22. Registrar mostradas y jugadas independientemente.
- AT-23. Conservar estado completo para recuperación exacta.
- AT-24. Actualizar contenido fuera de encuentros activos; conservar datos válidos y eliminar referencias retiradas.
- AT-25. Validar IDs duplicados, campos obligatorios, niveles, referencias y estados antes de publicar.
### 4.4 Motor
- AT-26. Motor TypeScript independiente de React e interfaz.
- AT-27. Máquina de estados explícitos y acciones compatibles.
- AT-28. Excluir preguntas del encuentro actual, priorizar nunca mostradas, luego anteriores.
- AT-29. Equiprobabilidad dentro del grupo elegible.
- AT-30. IDs internos de jugadores independientes de nombres; primer jugador aleatorio.
- AT-31. Alternar solo al confirmar avance hacia nueva pregunta.
- AT-32. Nivel fijo agotado: repetir o finalizar, sin cambio automático.
- AT-33. Progresivo agotado anticipadamente: nivel completado si aceptan avanzar.
- AT-34. Aleatorio: elegir primero nivel disponible distinto del anterior y luego pregunta elegible (excepción si único nivel).
- AT-35. Manual: separar nivel actual y seleccionado para siguiente.
- AT-36. Repetición autorizada abre nuevo ciclo del conjunto agotado, sin repetir dentro del ciclo.
- AT-37. Bloquear acciones simultáneas y esperar 3 segundos desde visualización efectiva.
- AT-38. Guardar turno, historial y estado mediante transacciones.
- AT-39. Aleatoriedad reproducible y pruebas de selección, turnos, modos, agotamiento y recuperación.
### 4.5 Persistencia
- AT-40. IndexedDB fuente persistente, Zustand estado activo, sin duplicar en LocalStorage.
- AT-41. Guardado inmediato por acción relevante, no por intervalo o cierre.
- AT-42. Recuperar pantalla, pregunta, turno, reflexión y demás estados sin nueva selección aleatoria.
- AT-43. Favoritas, nombres e historial sin vencimiento mientras almacenamiento disponible.
- AT-44. Limpiar datos temporales al completar cierre o confirmar descarte; conservar persistentes válidos.
- AT-45. Web Locks API y alternativa para impedir modificaciones simultáneas.
- AT-46. Esquema IndexedDB versionado mediante Dexie; migrar sin eliminar datos válidos.
- AT-47. Eliminar referencias de preguntas retiradas transaccionalmente al actualizar.
- AT-48. Solicitar almacenamiento persistente si navegador permite, sin interrupciones innecesarias.
- AT-49. Continuar en memoria si falla almacenamiento, advertir posible pérdida.
- AT-50. No almacenar respuestas, conversaciones, grabaciones ni enviar datos locales del juego a servidores en 0.1.
- AT-51. Probar recuperación, migraciones, errores, limpieza y protección entre pestañas.
### 4.6 PWA
- AT-52. Vite PWA Plugin + Workbox + injectManifest.
- AT-53. Tipografías, iconos, logos y recursos locales; sin dependencias externas durante juego.
- AT-54. Descargar y verificar todos los recursos/contenidos antes de declarar offline disponible.
- AT-55. Preparación en segundo plano; permitir jugar online cuando contenido disponible.
- AT-56. Continuar sin alertas ante pérdida de conexión; informar solo al usar función que requiere red.
- AT-57. Manifiesto PWA standalone, identidad propia, instalación opcional.
- AT-58. Descargar y preparar actualizaciones sin activarlas mientras exista encuentro activo o guardado.
- AT-59. Coordinar versiones código, contenido y base de datos.
- AT-60. Sin plazo máximo de actualización pendiente en 0.1.
- AT-61. Intentar conservar última versión funcional ante actualización fallida.
- AT-62. Screen Wake Lock API cuando dispositivo permita.
- AT-63. Canvas API local + Web Share API, respetar requisito de conexión.
- AT-64. Detectar capacidades reales y adaptar sin impedir juego principal.
- AT-65. Probar instalación, offline, actualizaciones, recuperación y compatibilidad en dispositivos reales.
### 4.7 Infraestructura
- AT-66. GitHub, GitHub Actions, Netlify y dominio existente.
- AT-67. Landing y aplicación independientes.
- AT-68. app.presentes.com.ar origen permanente.
- AT-69. Tres entornos: local, pruebas, producción.
- AT-70. Ramas temporales, validar develop, integrar main tras aprobación.
- AT-71. Aprobación explícita antes de producción, incluso cambios IA.
- AT-72. GitHub Actions para validaciones y pruebas.
- AT-73. ESLint, Prettier, Vitest, React Testing Library, Playwright, Zod.
- AT-74. Despliegues versionados y rollback compatible con datos y PWA.
- AT-75. HTTPS, 2FA, políticas seguridad, auditoría dependencias, permisos mínimos.
- AT-76. Diagnósticos técnicos, registros infraestructura y feedback voluntario; sin seguimiento jugadores.
- AT-77. Respaldos independientes código, documentación y contenido; no datos remotos de jugadores.
- AT-78. Priorizar infraestructura gratuita mientras suficiente; evaluar ampliaciones.
### 4.8 Escalabilidad comercial
- AT-79. Preparar funcionalidades comerciales sin implementarlas en 0.1.
- AT-80. Supabase candidato preferente sujeto a evaluación futura.
- AT-81. Distinguir mazos, productos, compras, licencias, códigos y activaciones.
- AT-82. Interfaz desacoplada de acceso a mazos; inicialmente sin validación comercial.
- AT-83. Preparar licencias futuras mediante códigos validados en servidor.
- AT-84. Registro y límites configurables de activaciones, sin identificación invasiva.
- AT-85. Descargas autorizadas en versión comercial, sin contenido pago en archivos públicos.
- AT-86. Juego offline tras validar acceso y descargar contenido autorizado.
- AT-87. Integraciones de pagos independientes de motor y contenido.
- AT-88. Verificar compras en servidor y evitar licencias duplicadas.
- AT-89. Preparar futuro panel de mazos, contenido, licencias y compras.
- AT-90. Separar datos comerciales y privados de encuentros.
- AT-91. Postergar precios, vencimientos, límites, recuperación y modelos de licencias al plan comercial.
- AT-92. Sin pagos, backend comercial, autenticación, licencias ni panel administrativo en 0.1.

## 5. Contratos y organización de implementación

Estructura de referencia (crear solo lo necesario):
```
PRESENTES/
  PRESENTES_MASTER.md
  AGENTS.md README.md CHANGELOG.md ROADMAP.md
  src/{components,screens,engine,store,database,services,styles,utils,types}/
  content/decks.json
  content/parejas/questions.json
  content/parejas/closing.json
  public/{logos,icons,fonts}/
  public/manifest.webmanifest
  tests/{engine,database,integration,e2e}/
  .github/workflows/
  package.json vite.config.ts tsconfig.json netlify.toml
```

Contratos de referencia, nombres de campos ajustables sin alterar reglas:
- Mazo: id, name, description, status, contentVersion, playerCount, levels, modes, language, questions, closing, waitlistUrl. Ejemplo id parejas-soft.
- Pregunta: id (PAR-000001), deckId, text, levelId, tags, type, status, language, revision. Reflexión: ID PAR-C-000001, banco independiente. Otros prefijos AMI, NID.
- Dexie: settings, favorites, questionHistory, closingHistory, activeSession, content, metadata. Esquema con versión independiente. Zustand no duplica persistencia.
- Encuentro: ID, mazo y versión de contenido fijada, jugadores IDs internos/nombres, modo, nivel actual/pendiente, intervalo y contadores, turno, pregunta preparada/visible, fase, IDs usados y ciclos autorizados, tamaño tipográfico, confirmaciones pendientes, reflexión seleccionada.
- Máquina de estados: configuración, inicialización, transición, pregunta activa, confirmación, nivel agotado, mazo agotado, ciclo progresivo completado, reflexión, finalizado. Cancelar confirmación restaura estado previo. Pregunta preparada no cuenta mostrada hasta visualizar. Favorita/compartir/Aa no alteran turno o progreso.
- Cache Storage: código, CSS, fuentes, iconos, logos y recursos versionados; IndexedDB: contenido validado. Manifiesto PRESENTES/Presentes, P amarillo, standalone, vertical preferida, fondo crema, scope app completo. Wake Lock best effort, recuperar al volver visible, liberar al finalizar.
- Publicación: rama temporal → CI → develop → pruebas reales → aprobación humana → main → Netlify → etiqueta y changelog. Pruebas y producción en orígenes separados; conservar landing y DNS actuales. No indexar pruebas; no equivale a privacidad. No secretos en frontend ni VITE_. No distribuir borradores ni contenido comercial en builds públicos. Fijar dependencias mediante lockfile. Costos gratuitos sujetos a cuotas reales; no garantizar USD 0.
- Comercial futuro: producto puede incluir varios mazos; licencia derecho de acceso, código instrumento, activación vinculación instalación/cuenta. Validación inicial online, descarga autorizada, uso offline; revalidación y recuperación pendientes. Pagos verificados servidor, idempotencia. No elegir proveedor definitivo todavía. No implementar tablas/servicios comerciales reales en 0.1.

## 6. Riesgos y criterios técnicos obligatorios

- AT-58: el navegador puede activar un Service Worker nuevo cuando se cierran todos los clientes. Distinguir activación técnica del worker y activación de cambios incompatibles; conservar recursos y contenido fijados o runtime compatible, evitar migraciones/limpiezas incompatibles hasta finalizar. Probar reapertura tras cerrar todas las pestañas. No prometer que basta omitir skipWaiting.
- Recuperación limitada a última transacción confirmada. Modo temporal no debe sobrescribir datos válidos más recientes ni mostrar favorita como persistida si falla guardado. Almacenamiento puede perderse por borrado, cuota, navegador, modo privado, sistema operativo o cambio de origen.
- Alternativa a Web Locks requiere propiedad y comprobación transaccional antes de escribir, recuperación de bloqueo abandonado y protección contra escritor obsoleto; probar concurrencia real.
- Rollback de hosting no revierte IndexedDB ni caché PWA; preferir corrección hacia adelante si incompatible. No restaurar referencias retiradas automáticamente.
- navigator.onLine no garantiza Internet; detectar capacidades Web Share y archivos, acción explícita después de vista previa; no fallback de descarga. Wake Lock no garantizado. Primera apertura offline sin recursos puede mostrar error del navegador.
- Contenido offline extraíble; descarga autorizada no equivale a DRM infalible. Revocación remota no inmediata offline. No identificación infalible de dispositivo físico. Reglas comerciales pendientes.
- Precisar en pruebas precedencia de agotamiento de mazo/nivel y final del último nivel progresivo; reiniciar progresivo no autoriza repetición por sí solo. No cambiar reglas sin aprobación.
- Contraste de transición blanco/amarillo pendiente; verificar WCAG AA y diseños finales. No corregir estética unilateralmente.

## 7. Ejecución acelerada y aceptación

Prioridad: primera versión jugable, no más cuestionarios ni documentación duplicada. Estimaciones anteriores de 12–20 jornadas y luego 14–27 horas son orientativas, no compromisos ni mediciones. No hay código o infraestructura nueva verificados.

1. Núcleo: organizar este documento y referencias; seleccionar 30+10 piezas reales; inicializar proyecto y pruebas; JSON/Zod; motor cuatro modos, turnos, agotamiento, cierre; persistencia y recuperación. Interfaz provisional permitida para prueba técnica, no como diseño definitivo.
2. Experiencia completa: aplicar referencias aprobadas, favoritas, Aa, compartir, listas de espera, información, Wake Lock, PWA offline y actualizaciones. Resolver diseños faltantes sin frenar núcleo. No implementar backend/pagos/activaciones.
3. Calidad y publicación: pruebas unitarias, persistencia, componentes, Playwright, Android Chrome e iPhone Safari reales y escritorio; modo avión, recuperación, concurrencia, migraciones, actualización, accesibilidad. Corregir errores críticos; publicar entorno pruebas, autorización explícita para producción; validación interna y 5–10 parejas, feedback voluntario y alcance 0.2.

Aceptación: iniciar/continuar/finalizar cuatro modos; alternancia consistente; ninguna repetición no autorizada; recuperar estado confirmado; favoritas persistentes; offline tras preparación; actualización no disruptiva; errores controlados; privacidad; pruebas críticas satisfactorias y referencias visuales respetadas. No declarar lista sin verificar.

## 8. Pendientes reales y reglas para IA

Pendientes inmediatos: selección de 30 preguntas y 10 reflexiones reales, repositorio/entornos, implementación y pruebas. Diseño: referencias restantes, contraste, animaciones complejas postergables. Manual editorial completo y banco comercial no bloquean núcleo. Plan comercial, legal, licencias, pagos, backend, métricas y panel administrativo pendientes para etapa posterior. Lista de espera y feedback requieren definir servicio online separado; no enviar datos privados de juego.

Reglas: consultar este documento antes de programar; no agregar ni quitar funcionalidades aprobadas, no reinterpretar diseños; separar contenido y código; conservar IDs; ejecutar pruebas y registrar cambios; informar limitaciones y decisiones no autorizadas; pedir resolución solo ante contradicción material; no publicar producción sin autorización. Mantener AGENTS.md breve apuntando a este documento, sin copiarlo entero. No confundir planificación con implementación. Las referencias visuales originales deben acompañar el Markdown cuando se trabaje en otra herramienta.

Fuentes y alcance: consolidación de la conversación, Especificación Funcional 1.0 y Arquitectura Técnica 1.0 (AT-01–92), decisiones de marca y diseño recuperadas del contexto disponible. No se ha cotejado un brandbook externo independiente ni incorporado los archivos gráficos. Los nombres de campos, estructura de carpetas y secuencia acelerada son referencias de implementación, no nuevas resoluciones de producto.
