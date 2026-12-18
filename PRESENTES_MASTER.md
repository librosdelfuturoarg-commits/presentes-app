# PRESENTES — Documento maestro

Versión documental 1.2 · 14/12/2026 · Objetivo: aplicación 0.1.0 (Parejas Soft) con acceso pago y rediseño visual.

**Estado:** definición funcional y arquitectura aprobadas; app publicada en app.presentes.com.ar con acceso pago (PR #4 a #6); rediseño visual aprobado en el lienzo «Presentes · Pantallas del juego» e implementado en el PR #8. Este documento reúne las decisiones disponibles en la conversación y su contexto histórico; no sustituye las imágenes originales ni certifica pruebas. Prioridad actual: velocidad, primera versión jugable, sin más planificación redundante.

## 1. Marca y producto

PRESENTES ® — Vínculos | Conexión | Experiencias. Un universo de excusas para contarnos historias. Siempre hay algo más por descubrir.

Marca de experiencias y herramientas para fortalecer vínculos mediante conversaciones, descubrimiento y momentos compartidos. No limitar la marca a cartas ni a desconectarse de pantallas. Tono cálido, cercano, humano, español rioplatense; evitar romanticismo vacío. Identidad editorial contemporánea con toques lúdicos, marca protagonista. Instagram: @presentes______ (nombre: PRESENTES ®️ vínculos | conexión | experiencias). Landing www.presentes.com.ar; juego app.presentes.com.ar; hosting Netlify, dominio DonWeb. Producto digital primero, físico después. Parejas Soft es el primer mazo; Niños, Mamá y Papá, Abuelas y abuelos, Amigos y Nido (embarazo y primeros años) son líneas futuras, no jugables todavía (nombres para el mercado argentino; el orden del catálogo queda a revisar). Parejas se vende en Impultienda a $15.990 (precio tachado $31.990); el acceso pago se describe en PRESENTES_ACCESO_PAGO.md.

## 2. Identidad visual y experiencia

- Minimalismo editorial cálido, sofisticado, mucho espacio negativo. Sin sombras, degradados, ondas, destellos, rayitas radiales ni adornos tipo IA. Sin modo oscuro, sonidos ni vibraciones. Única excepción aprobada (13/12/2026): el difuminado detrás de un botón flotante, para indicar que la lista sigue y se puede hacer scroll (Selección).
- Logotipo de app: presentes en minúsculas, DM Serif Display, un punto amarillo a cada lado; sin ® en app. Isotipo P amarillo en la animación de apertura. Ícono de la app instalada y favicon de la web y la app (14/12/2026): «p» negra en DM Serif Display con un punto amarillo a cada lado, sobre crema. Pequeño y centrado arriba en todas las pantallas, incluida la Bienvenida (la apertura animada es aparte). En Carta y Transición, los puntos toman el color del nivel en juego. La referencia visual más reciente aprobada manda sobre descripciones anteriores.
- Paleta: crema #FFF8ED, azul #2346BE, amarillo #FFCA48, coral #FF7859, negro azulado #101521, gris cálido #C8C3BA para tarjetas y elementos decorativos; gris cálido oscurecido #8C8882 para bordes de campos y controles (contraste WCAG 1.4.11). Sin lavanda; verde solo funcional. Descubrir amarillo, Acercarnos coral, Profundizar azul; color más texto, sin símbolos de nivel. Los selectores de nivel van siempre en su color; los no elegidos, atenuados con un tono claro del mismo color y texto legible. Azul del Cierre #1C2D9E. Gris para texto sobre crema #6B6762.
- DM Serif Display Regular e Italic 400 para preguntas y textos editoriales; DM Sans para interfaz, botones semibold. Preguntas alineadas a izquierda, sin énfasis arbitrario. Comillas grandes expresivas, recortables y de baja opacidad cuando son fondo; globos secundarios; subrayados amarillos selectivos. En Carta y Transición, el subrayado del nombre y las comillas de fondo toman el color del nivel (comillas en tono pálido: #FFE9B8, #FFCEBC, #C8CBE1). Títulos de sección de interfaz en DM Sans mayúscula, 15 px, semibold con espaciado.
- Botones cápsula, secundarios de texto, acciones circulares delineadas, iconos Lucide (heart, share-2 como referencia; no sustituir icono aprobado silenciosamente). Márgenes 24px (Carta y Cierre 32px, Bienvenida 28px), ancho escritorio máximo 480px, espaciado base 8px, tarjetas, filas y recuadros con radio 16px, controles táctiles mínimo 44px. El primer contenido arranca a unos 80px del borde superior, con el mismo aire bajo el logo en todas las pantallas. Botón principal siempre en el mismo lugar: franja fija abajo, que termina a 64px del borde inferior; si hay un texto secundario («Volver», «Finalizar encuentro»), va debajo del botón. El contenido largo pasa por debajo de la franja. Sin navegación inferior. Scroll natural. WCAG AA, lectores de pantalla, movimiento reducido.
- Splash P → presentes, unos 2 segundos; animación definitiva pendiente. Animaciones suaves 300–500 ms como referencia, sin bloquear desarrollo por animación líquida.

### Pantallas y referencias

| Pantalla | Especificación visual |
|---|---|
| Bienvenida | Crema, logo pequeño arriba, comillas azules grandes, «Un ratito para / estar presentes.» en dos renglones, «***Activen el modo “No molestar” en su celu***, acomódense y compartan algunas historias.», globo amarillo de fondo (35 %) detrás del botón «Empezar». |
| Selección | «Elijan su próximo encuentro.» Mazos como filas iguales: los comprados en azul, comillas en color y «JUGAR»; en muestra gratis, «Probar gratis», «Muestra gratis», «Comprar el mazo completo» y «Ya lo compré: activar». Debajo, «OTROS MAZOS DISPONIBLES» en mayúscula chica y los mazos futuros en grises, con «Próximamente» y «Quiero saber más». Botón flotante «Nuestras cartas favoritas» con difuminado detrás. Sin mensaje de descuento. |
| Configuración | Sin título visible («Configuren su encuentro» solo para lectores de pantalla). Dos recuadros: «¿CÓMO SE LLAMAN?» con dos campos, y «¿CÓMO QUIEREN JUGAR?» con los cuatro modos (ícono en la paleta, nombre DM Sans, descripción) y sus opciones: selector de nivel («Nivel del encuentro: X» / «Nivel para empezar: X») y contador «Preguntas por nivel» (1–10). «Comenzar encuentro →» y «← Volver» fijos abajo. |
| Carta maestra | Crema, márgenes 32px, logo pequeño centrado, «LE TOCA A **SOFÍA** (CONTESTA JUAN)» arriba a la izquierda en DM Sans mayúscula, nombre en negrita con subrayado del color del nivel, comillas pálidas del color del nivel recortadas arriba a la derecha, pregunta serif grande alineada a la izquierda y centrada verticalmente en el espacio libre con centrado óptico (un poco por encima del centro, 45 %; reemplaza la regla anterior del 29 % de altura), nivel en píldora de color y tres acciones circulares (Aa, corazón, compartir), botón azul «Siguiente pregunta →», «Finalizar encuentro» subrayado abajo. Base visual para todo lo demás. |
| Transición | Crema, logo pequeño con puntos del color del nivel de la pregunta que viene, comillas pálidas del mismo color, «Le toca preguntar a», nombre serif grande con subrayado del color del nivel, «(contesta Juan)» con el nombre de la otra persona, botón azul «Continuar →». Sin instrucción de pasar el celular ni nombre del nivel escrito. Reemplaza la referencia anterior de fondo amarillo. |
| Cierre | Fondo azul #1C2D9E, logo crema y puntos amarillos, comillas amarillas grandes al 35 % recortadas a la izquierda, reflexión serif crema centrada, «Siempre hay algo más por descubrir…» en cursiva a mitad de camino entre la reflexión y el botón, botón amarillo «Hasta el próximo encuentro». Sin enlace visible de feedback. |
| Favoritas | «Nuestras cartas favoritas» y «Las preguntas que guardaron, para volver a ellas cuando quieran.»; filtros Todas (neutro) / Descubrir / Acercarnos / Profundizar en su color; tarjetas delineadas con comillas del color del nivel, pregunta completa en DM Sans, compartir y corazón coral para quitar; recientes primero; estado vacío («Todavía no guardaron ninguna pregunta.»); botón «Volver» fijo abajo. |
| Compartida | 9:16 crema, logo centrado arriba, pregunta serif izquierda, sin nombres, turno, categoría ni ilustración individual; pie izquierda UN UNIVERSO DE EXCUSAS PARA CONTARNOS HISTORIAS, derecha www.presentes.com.ar; sin línea ni marco. |

Todas las pantallas del juego tienen referencia final aprobada en el lienzo «Presentes · Pantallas del juego» (13/12/2026), incluidas las variantes por modo, nivel y tamaño de letra. No reinterpretar imágenes. Este Markdown describe las referencias, no incorpora los archivos gráficos originales.

## 3. Especificación funcional consolidada

### Acceso y configuración
- Bienvenida en cada nuevo acceso; instalación PWA opcional, sin interrupciones. Catálogo futuro visible con lista de espera online mediante Netlify Forms, servicio separado del juego.
- Sin login. Dos personas juntas, un mismo celular. Nombres opcionales: ambos completos o ambos vacíos, recortar espacios, máximo 25 caracteres, si ambos están vacíos, usar «Jugador 1» y «Jugador 2»; iguales permitidos con diferenciación numerada (por ejemplo, «Ana 1» y «Ana 2»). Recordar nombres editables, no recordar ni preseleccionar modo.
- Cuatro modos: Nivel fijo (nivel elegido durante todo el encuentro); Progresivo (Descubrir → Acercarnos → Profundizar, intervalo 1–10, inicial 5); Aleatorio total (nivel aleatorio distinto del anterior si hay alternativas); Manual (nivel inicial y cambio tocando categoría, efectivo en próxima pregunta).
- Progresivo: salvo que se haya agotado el mazo, tras recorrer tres niveles, «Completaron el encuentro de hoy. ¿Quieren continuar o lo damos por finalizado?». Continuar reinicia desde Descubrir y repite mensaje cada ciclo completo; finalizar desde ese mensaje va directamente a reflexión. Agotamiento anticipado permite avanzar previa aceptación o repetir.

### Juego y cierre
- Primer jugador aleatorio; turnos alternados con nombres. Quien tiene el turno lee la pregunta y la otra persona contesta; la Transición y la Carta lo indican («(contesta …)»). Transición antes de cada pregunta, incluida primera, con Continuar. Siguiente bloqueado 3 segundos desde visualización efectiva; evitar doble toque. Mantener pantalla encendida cuando sea posible.
- Preguntas aleatorias, priorizar nunca mostradas en dispositivo; no repetir dentro del encuentro salvo agotamiento y aceptación expresa. Registrar mostrada al visualizar y jugada al avanzar o finalizar. No pases, swipe, volver atrás, duración obligatoria, puntuaciones ni ganadores. Sin indicador general de progreso (referencia progresivo según especificación).
- Nivel fijo agotado: repetir o finalizar. Manual: cambiar nivel o repetir; finalizar disponible. Aleatorio: otro nivel disponible automáticamente, mismo nivel consecutivo si único. En progresivo, aleatorio y manual, el agotamiento del mazo tiene precedencia sobre el del nivel: mostrar «Ya jugaron todas las preguntas del mazo» con «Empezar un nuevo recorrido» o finalizar. En nivel fijo tiene precedencia el agotamiento del nivel. No borrar historial al reiniciar ciclo. Nivel vacío: informar y ofrecer opciones compatibles.
- Guardar encuentro automáticamente; al reabrir ofrecer recuperar exactamente pantalla/pregunta/turno o iniciar nuevo con confirmación de descarte. Al retomar en la pantalla de una pregunta, reiniciar el bloqueo de avance de 3 segundos. Sin vencimiento. Un encuentro activo por contexto de almacenamiento. Proteger salida accidental del navegador cuando sea posible.
- Finalizar con confirmación (excepto desde mensaje progresivo), incluso sin avanzar cartas. Reflexión aleatoria independiente del nivel, sin repetir hasta agotar banco, luego reiniciar ciclo. Si banco inválido/vacío por error, solo frase de cierre. Al completar cierre regresar a selección.

### Favoritas, compartir, accesibilidad
- Corazón inmediato, sin confirmación ni duplicados; colección por dispositivo, estado visible; eliminar desde lista con deshacer 5 segundos. Lectura completa en listado, filtros por nivel y futuros mazos, recientes primero, estado vacío, sin máximo artificial. Reflexiones no son favoritas ni compartibles.
- Compartir cualquier pregunta desde carta o favoritas: vista previa, menú nativo, imagen local sin información personal. Solo online; sin descarga PNG ni fallback de descarga; incompatibilidad o error informado, permitir reintentar si procede. Cancelar no cambia juego. Sin ilustraciones individuales.
- Aa: normal/mediano/grande (32/38/44 px), normal inicial por encuentro; cada toque agranda y el tercero vuelve al normal; cambio inmediato, conservar al recuperar. Preguntas largas: scroll del área sin reducir tamaño elegido. Imagen compartida con tipografía adaptativa independiente. Vertical prioritario, horizontal usable, lectores de pantalla y movimiento reducido.

### Datos, errores y offline
- Guardar nombres, favoritas, historial de preguntas y reflexiones, encuentro activo. No almacenar respuestas, conversaciones o grabaciones. Sin historial de encuentros visible, sincronización, botón borrar todo, exportación ni respaldo de datos del jugador. Advertir que borrar datos del navegador puede eliminar historial/favoritas.
- Primera apertura online, preparar todos los recursos y preguntas; el contenido validado de la muestra gratis se distribuye dentro de la app y se guarda para uso offline en Cache Storage; el mazo pago se descarga tras validar el acceso y se guarda en IndexedDB (tabla content). Informar preparación incompleta. Cuatro modos, favoritas y recuperación offline; compartir/lista de espera/feedback requieren conexión. No alertar pérdida de conexión durante juego; recuperar servicios al reconectar.
- Instalación discreta desde selección cuando disponible, ocultar si instalada, no insistir si rechazada, sin instrucciones manuales iPhone. Actualizaciones fuera de encuentro, conservar datos, versión visible en información.
- Error de mazo: reintentar; pregunta inválida: excluir; error favorita: informar sin corazón falsamente activo; error compartir: informar/reintentar; almacenamiento no disponible: modo temporal con advertencia; encuentro dañado: permitir nuevo sin borrar otros datos; actualización fallida: conservar última funcional cuando posible; evitar escrituras simultáneas entre pestañas. Mensajes cercanos sin códigos técnicos.

### Contenido y validación
- Mazos independientes, no ediciones de un mismo mazo; niveles y modos configurables por mazo, estados desarrollo/próximamente/publicado/desactivado; historial separado, ampliaciones sin reinicio.
- Pregunta con ID permanente, un nivel, etiquetas internas múltiples, tipo, estado editorial borrador/revisión/aprobada/activa/archivada, idioma es-AR inicial. Corrección menor conserva ID; cambio de sentido crea otro. Retirada elimina referencias locales de favoritas e historial al actualizar; ID no reutilizable desde la primera publicación. El contenido definitivo inicial reutiliza los IDs PAR-000001 en adelante porque el contenido provisorio nunca se publicó. Sin ilustraciones asociadas. Reflexiones separadas por mazo.
- 30 preguntas reales (10 por nivel) y 10 reflexiones para 0.1; no esperar banco comercial completo. Banco independiente del código. Selección exacta pendiente; no presentar ejemplos como selección definitiva.
- Pruebas internas y luego 5–10 parejas sin explicación detallada previa; feedback voluntario sobre conversaciones generadas, facilidad, modos, ritmo, frustraciones, intención de reutilizar/recomendar/pagar. Feedback mediante Netlify Forms, servicio online separado del juego, accesible también por enlace directo /#feedback. Nunca enviar nombres, preguntas, respuestas ni historial a los formularios de lista de espera o feedback. Nunca pedir respuestas privadas. Priorizar correcciones antes de nuevas funciones; decidir 0.2 tras resultados.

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
- AT-10. develop pruebas en presentes-pruebas.netlify.app (sin protección de acceso, no indexado), main producción en app.presentes.com.ar solo con aprobación explícita; ambas conectadas a Netlify.
- AT-11. Documentos maestros Markdown en repositorio (este archivo los consolida por solicitud posterior).
- AT-12. AGENTS.md, README.md, CHANGELOG.md, ROADMAP.md.
- AT-13. Tres números de versión; separar versiones app, contenido y documentos.
- AT-14. Pruebas automatizadas motor, persistencia y flujos críticos desde 0.1.
### 4.3 Datos
- AT-15. Separar contenido de datos de jugadores.
- AT-16. JSON versionado para mazos, niveles, preguntas y reflexiones.
- AT-17. Configurar niveles, modos y cantidad de jugadores por mazo; inicialmente solo dos.
- AT-18. IDs alfanuméricos con prefijo por mazo y numeración correlativa, nunca reutilizados desde la primera publicación. El contenido definitivo inicial reutiliza PAR-000001 en adelante porque el provisorio nunca se publicó.
- AT-19. Revisión numérica; conservar ID en correcciones menores, nuevo ID en cambios sustanciales.
- AT-20. Tablas independientes para preferencias, favoritas, historial preguntas, historial cierre, encuentro activo y metadatos. El contenido validado se distribuye dentro de la app y se conserva en Cache Storage, no en IndexedDB; excepción (1.2): el mazo pago descargado se guarda en IndexedDB (tabla content).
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
- AT-30. IDs internos de jugadores independientes de nombres; primer jugador aleatorio. Sin nombres: «Jugador 1» y «Jugador 2»; nombres iguales: diferenciación numerada (por ejemplo, «Ana 1» y «Ana 2»).
- AT-31. Alternar solo al confirmar avance hacia nueva pregunta.
- AT-32. Nivel fijo agotado: repetir o finalizar, sin cambio automático.
- AT-33. Progresivo agotado anticipadamente: nivel completado si aceptan avanzar.
- AT-34. Aleatorio: elegir primero nivel disponible distinto del anterior y luego pregunta elegible (excepción si único nivel).
- AT-35. Manual: separar nivel actual y seleccionado para siguiente.
- AT-36. Repetición autorizada abre nuevo ciclo del conjunto agotado, sin repetir dentro del ciclo. En progresivo, aleatorio y manual, mazo agotado precede a nivel agotado: «Ya jugaron todas las preguntas del mazo», con «Empezar un nuevo recorrido» o finalizar. En nivel fijo prevalece nivel agotado.
- AT-37. Bloquear acciones simultáneas y esperar 3 segundos desde visualización efectiva; reiniciar los 3 segundos al retomar un encuentro guardado en pantalla de pregunta.
- AT-38. Guardar turno, historial y estado mediante transacciones.
- AT-39. Aleatoriedad reproducible y pruebas de selección, turnos, modos, agotamiento y recuperación.
### 4.5 Persistencia
- AT-40. IndexedDB fuente persistente de datos locales del jugador y metadatos, no del contenido del mazo (salvo el mazo pago descargado, 1.2); Zustand estado activo, sin duplicar en LocalStorage.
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
- AT-54. Descargar y verificar todos los recursos/contenidos antes de declarar offline disponible. El contenido validado se distribuye dentro de la app y se conserva en Cache Storage, sin copiarlo a IndexedDB; el mazo pago se descarga tras validar el acceso y se guarda en IndexedDB (1.2).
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
- AT-69. Tres entornos: local, pruebas (presentes-pruebas.netlify.app, develop, sin protección de acceso, no indexado), producción (app.presentes.com.ar, main, solo con aprobación explícita).
- AT-70. Ramas temporales, validar develop, integrar main tras aprobación.
- AT-71. Aprobación explícita antes de producción, incluso cambios IA.
- AT-72. GitHub Actions para validaciones y pruebas.
- AT-73. ESLint, Prettier, Vitest, React Testing Library, Playwright, Zod.
- AT-74. Despliegues versionados y rollback compatible con datos y PWA.
- AT-75. HTTPS, 2FA, políticas seguridad, auditoría dependencias, permisos mínimos.
- AT-76. Diagnósticos técnicos, registros infraestructura y feedback voluntario; sin seguimiento jugadores. Lista de espera y feedback mediante Netlify Forms, servicio online separado del juego; nunca enviar nombres, preguntas, respuestas ni historial. Feedback accesible también por /#feedback.
- AT-77. Respaldos independientes código, documentación y contenido; no datos remotos de jugadores.
- AT-78. Priorizar infraestructura gratuita mientras suficiente; evaluar ampliaciones.
### 4.8 Escalabilidad comercial
- AT-79. Preparar funcionalidades comerciales sin implementarlas en 0.1.
- AT-80. Se empieza con Netlify Blobs (1.2); Supabase sigue como candidato futuro.
- AT-81. Distinguir mazos, productos, compras, licencias, códigos y activaciones.
- AT-82. Interfaz desacoplada de acceso a mazos; inicialmente sin validación comercial.
- AT-83. Acceso con email de la compra + número de pedido validados en servidor, sin códigos (1.2).
- AT-84. Registro y límites configurables de activaciones, sin identificación invasiva.
- AT-85. Descargas autorizadas en versión comercial, sin contenido pago en archivos públicos.
- AT-86. Juego offline tras validar acceso y descargar contenido autorizado.
- AT-87. Integraciones de pagos independientes de motor y contenido.
- AT-88. Verificar compras en servidor y evitar licencias duplicadas.
- AT-89. Preparar futuro panel de mazos, contenido, licencias y compras.
- AT-90. Separar datos comerciales y privados de encuentros.
- AT-91. Postergar precios, vencimientos, límites, recuperación y modelos de licencias al plan comercial.
- AT-92. (1.2) Se permiten backend comercial mínimo (Netlify Functions + Blobs), acceso pago por compra de Impultienda y la pantalla de soporte `#admin`. Se mantienen fuera los pagos propios, la autenticación de usuarios y el panel administrativo completo.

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
- Dexie: settings, favorites, questionHistory, closingHistory, activeSession, metadata. Esquema con versión independiente. Zustand no duplica persistencia.
- Encuentro: ID, mazo y versión de contenido fijada, jugadores IDs internos/nombres, modo, nivel actual/pendiente, intervalo y contadores, turno, pregunta preparada/visible, fase, IDs usados y ciclos autorizados, tamaño tipográfico, confirmaciones pendientes, reflexión seleccionada.
- Máquina de estados: configuración, inicialización, transición, pregunta activa, confirmación, nivel agotado, mazo agotado, ciclo progresivo completado, reflexión, finalizado. Cancelar confirmación restaura estado previo. Pregunta preparada no cuenta mostrada hasta visualizar. Favorita/compartir/Aa no alteran turno o progreso.
- Cache Storage: código, CSS, fuentes, iconos, logos y recursos versionados y contenido validado distribuido dentro de la app para uso offline; IndexedDB: datos locales del jugador y metadatos, sin copia del contenido. Manifiesto PRESENTES/Presentes, P amarillo, standalone, vertical preferida, fondo crema, scope app completo. Wake Lock best effort, recuperar al volver visible, liberar al finalizar.
- Publicación: rama temporal → CI → develop → pruebas reales → aprobación humana → main → Netlify → etiqueta y changelog. Pruebas en presentes-pruebas.netlify.app (develop, sin protección de acceso, no indexado) y producción en app.presentes.com.ar (main, solo con aprobación explícita), en orígenes separados; conservar landing y DNS actuales. No indexar pruebas; no equivale a privacidad. No secretos en frontend ni VITE_. No distribuir borradores ni contenido comercial en builds públicos. Fijar dependencias mediante lockfile. Costos gratuitos sujetos a cuotas reales; no garantizar USD 0.
- Comercial futuro: producto puede incluir varios mazos; licencia derecho de acceso, código instrumento, activación vinculación instalación/cuenta. Validación inicial online, descarga autorizada, uso offline; revalidación y recuperación pendientes. Pagos verificados servidor, idempotencia. No elegir proveedor definitivo todavía. No implementar tablas/servicios comerciales reales en 0.1.

## 6. Riesgos y criterios técnicos obligatorios

- AT-58: el navegador puede activar un Service Worker nuevo cuando se cierran todos los clientes. Distinguir activación técnica del worker y activación de cambios incompatibles; conservar recursos y contenido fijados o runtime compatible, evitar migraciones/limpiezas incompatibles hasta finalizar. Probar reapertura tras cerrar todas las pestañas. No prometer que basta omitir skipWaiting.
- Recuperación limitada a última transacción confirmada. Modo temporal no debe sobrescribir datos válidos más recientes ni mostrar favorita como persistida si falla guardado. Almacenamiento puede perderse por borrado, cuota, navegador, modo privado, sistema operativo o cambio de origen.
- Alternativa a Web Locks requiere propiedad y comprobación transaccional antes de escribir, recuperación de bloqueo abandonado y protección contra escritor obsoleto; probar concurrencia real.
- Rollback de hosting no revierte IndexedDB ni caché PWA; preferir corrección hacia adelante si incompatible. No restaurar referencias retiradas automáticamente.
- navigator.onLine no garantiza Internet; detectar capacidades Web Share y archivos, acción explícita después de vista previa; no fallback de descarga. Wake Lock no garantizado. Primera apertura offline sin recursos puede mostrar error del navegador.
- Contenido offline extraíble; descarga autorizada no equivale a DRM infalible. Revocación remota no inmediata offline. No identificación infalible de dispositivo físico. Reglas comerciales pendientes.
- Verificar en pruebas la precedencia aprobada: mazo agotado sobre nivel agotado en progresivo, aleatorio y manual, y nivel agotado sobre mazo agotado en nivel fijo; verificar también el final del último nivel progresivo; reiniciar progresivo no autoriza repetición por sí solo. No cambiar reglas sin aprobación.
- Contraste de transición blanco/amarillo pendiente; verificar WCAG AA y diseños finales. No corregir estética unilateralmente.

## 7. Ejecución acelerada y aceptación

Prioridad: primera versión jugable, no más cuestionarios ni documentación duplicada. Estimaciones anteriores de 12–20 jornadas y luego 14–27 horas son orientativas, no compromisos ni mediciones. No hay código o infraestructura nueva verificados.

1. Núcleo: organizar este documento y referencias; seleccionar 30+10 piezas reales; inicializar proyecto y pruebas; JSON/Zod; motor cuatro modos, turnos, agotamiento, cierre; persistencia y recuperación. Interfaz provisional permitida para prueba técnica, no como diseño definitivo.
2. Experiencia completa: aplicar referencias aprobadas, favoritas, Aa, compartir, listas de espera, información, Wake Lock, PWA offline y actualizaciones. Resolver diseños faltantes sin frenar núcleo. No implementar backend/pagos/activaciones.
3. Calidad y publicación: pruebas unitarias, persistencia, componentes, Playwright, Android Chrome e iPhone Safari reales y escritorio; modo avión, recuperación, concurrencia, migraciones, actualización, accesibilidad. Corregir errores críticos; publicar entorno pruebas, autorización explícita para producción; validación interna y 5–10 parejas, feedback voluntario y alcance 0.2.

Aceptación: iniciar/continuar/finalizar cuatro modos; alternancia consistente; ninguna repetición no autorizada; recuperar estado confirmado; favoritas persistentes; offline tras preparación; actualización no disruptiva; errores controlados; privacidad; pruebas críticas satisfactorias y referencias visuales respetadas. No declarar lista sin verificar.

## 8. Pendientes reales y reglas para IA

Pendientes inmediatos: selección de 30 preguntas y 10 reflexiones reales, repositorio/entornos, implementación y pruebas. Diseño: referencias restantes, contraste, animaciones complejas postergables. Manual editorial completo y banco comercial no bloquean núcleo. Acceso pago implementado (PRESENTES_ACCESO_PAGO.md). Pendientes para etapa posterior: varios mazos pagos por dispositivo, métricas, panel administrativo completo, instrucciones del juego opcionales, paso a paso de «No molestar» en Android y iPhone, y el orden del catálogo futuro. Lista de espera y feedback: servicio online separado del juego definido como Netlify Forms; feedback accesible también por /#feedback. Nunca enviar nombres, preguntas, respuestas ni historial.

Reglas: consultar este documento antes de programar; no agregar ni quitar funcionalidades aprobadas, no reinterpretar diseños; separar contenido y código; conservar IDs; ejecutar pruebas y registrar cambios; informar limitaciones y decisiones no autorizadas; pedir resolución solo ante contradicción material; no publicar producción sin autorización. Mantener AGENTS.md breve apuntando a este documento, sin copiarlo entero. No confundir planificación con implementación. Las referencias visuales originales deben acompañar el Markdown cuando se trabaje en otra herramienta.

Fuentes y alcance: consolidación de la conversación, Especificación Funcional 1.0 y Arquitectura Técnica 1.0 (AT-01–92), decisiones de marca y diseño recuperadas del contexto disponible. No se ha cotejado un brandbook externo independiente ni incorporado los archivos gráficos. Los nombres de campos, estructura de carpetas y secuencia acelerada son referencias de implementación, no nuevas resoluciones de producto.

## Cambios 1.0 → 1.1

Decisiones aprobadas el 11/12/2026.

1. Precedencia de agotamiento del mazo sobre el nivel en progresivo, aleatorio y manual, con mensaje y opciones aprobados; excepción de nivel fijo. Secciones 3 (Acceso y configuración; Juego y cierre), 4.4 (AT-36) y 6.
2. Nombres por defecto «Jugador 1» y «Jugador 2» y diferenciación numerada de nombres iguales. Secciones 3 (Acceso y configuración) y 4.4 (AT-30).
3. Reinicio del bloqueo de 3 segundos al retomar una pregunta guardada. Secciones 3 (Juego y cierre) y 4.4 (AT-37).
4. Reutilización inicial de IDs PAR-000001 en adelante; prohibición de reutilización desde la primera publicación. Secciones 3 (Contenido y validación) y 4.3 (AT-18).
5. Contenido validado distribuido dentro de la app y conservado en Cache Storage para uso offline, sin copia en IndexedDB. Secciones 3 (Datos, errores y offline), 4.3 (AT-20), 4.5 (AT-40), 4.6 (AT-54) y 5 (Dexie y Cache Storage / IndexedDB).
6. Bordes de campos y controles #8C8882 (WCAG 1.4.11); #C8C3BA reservado para tarjetas y elementos decorativos. Sección 2.
7. Netlify Forms para lista de espera y feedback, separados del juego, sin envío de nombres, preguntas, respuestas ni historial; acceso directo /#feedback. Secciones 3 (Acceso y configuración; Datos, errores y offline; Contenido y validación), 4.7 (AT-76) y 8.
8. Entorno de pruebas presentes-pruebas.netlify.app (develop, sin protección de acceso, no indexado) y producción app.presentes.com.ar (main, aprobación explícita). Secciones 4.2 (AT-10), 4.7 (AT-69) y 5 (Publicación).

## Cambios 1.1 → 1.2

Decisiones aprobadas del 11/12/2026 al 14/12/2026.

1. **Acceso pago** (PRESENTES_ACCESO_PAGO.md, aprobado el 11/12/2026): venta en Impultienda, acceso con email + número de pedido, 4 dispositivos por compra (subido de 2 el 14/12/2026), muestra gratis de 5 preguntas, revalidación cada 7 días, revocación por reembolso o contracargo, Netlify Functions + Blobs, mazo pago descargado y guardado en IndexedDB. Pantalla de soporte `#admin` (13/12/2026). Secciones 1, 3 (Datos, errores y offline), 4.8 (AT-80, AT-83, AT-92) y 8.
2. **Rediseño visual** aprobado en el lienzo «Presentes · Pantallas del juego» (13/12/2026) y ajustado con la devolución de la vista previa (13–14/12/2026). Sección 2 y tabla de pantallas:
   - logo pequeño con un punto a cada lado en todas las pantallas;
   - botón principal fijo a 64px del borde inferior; difuminado detrás del botón flotante de la Selección (excepción al «sin degradados»);
   - colores por nivel en Carta y Transición (subrayado, puntos del logo, comillas); selectores de nivel en su color;
   - pregunta con centrado óptico (reemplaza el 29 % de altura);
   - Transición crema con «Le toca preguntar a … (contesta …)» (reemplaza fondo amarillo y «Es el turno de»);
   - Cierre azul #1C2D9E con «Siempre hay algo más por descubrir…»;
   - «Nuestras cartas favoritas»; radio 16px en tarjetas y recuadros.
3. **Tamaños de letra** 32/38/44 px con el más chico como inicial. Sección 3 (Favoritas, compartir, accesibilidad).
4. **Quién contesta** visible en Transición y Carta. Sección 3 (Juego y cierre).
5. **Catálogo futuro:** Niños, Mamá y Papá, Abuelas y abuelos, Amigos y Nido; precio de Parejas. Sección 1.
6. **Progresivo** mantiene el intervalo 1–10 (el lienzo mostraba 3/5/7/10; se conservó la regla aprobada).
