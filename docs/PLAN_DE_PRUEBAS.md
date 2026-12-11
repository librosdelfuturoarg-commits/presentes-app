# PRESENTES — Plan de pruebas con parejas

Versión documental 1.0 · 11/12/2026 · Aplicación 0.1.0 · Parejas Soft

Documento complementario al PRESENTES MASTER 1.1. No modifica sus resoluciones. Los umbrales de este plan son criterios operativos propuestos para una muestra exploratoria, no evidencia estadística ni requisitos nuevos del Master.

## 1. Objetivo y alcance

Validar durante siete días con 5–10 parejas si pueden jugar sin explicación detallada previa, si se generan buenas conversaciones, si el ritmo y la interfaz funcionan y si existe intención de volver, recomendar y pagar por otros mazos. Priorizar correcciones antes de nuevas funciones para 0.2.

- Juego: https://presentes-pruebas.netlify.app
- Feedback: https://presentes-pruebas.netlify.app/#feedback
- Entorno: develop, Netlify, sin protección de acceso y no indexado según Master 1.1. No equivale a privacidad.
- Feedback mediante Netlify Forms, separado del juego.
- Unidad de análisis: una devolución por pareja. Participación voluntaria.
- Regla absoluta: nunca solicitar ni registrar respuestas a las cartas ni conversaciones privadas.

## 2. Reclutamiento

Invitar hasta diez parejas; objetivo 7–10 devoluciones completas, mínimo cinco. Buscar variedad sin exigir cuotas rígidas.

| Código | Edades orientativas | Antigüedad | Familiaridad tecnológica |
|---|---|---|---|
| P-01 | 20–29 | Menos de 1 año | Alta |
| P-02 | 25–35 | 1–3 años | Alta |
| P-03 | 30–40 | 3–5 años | Media |
| P-04 | 35–45 | 5–10 años | Media |
| P-05 | 35–45 | Más de 10 años | Alta |
| P-06 | 40–50 | Menos de 3 años | Media |
| P-07 | 45–55 | Más de 15 años | Media |
| P-08 | 50–60 | Más de 20 años | Baja |
| P-09 | 60–70 | Más de 25 años | Baja |
| P-10 | Cualquier edad adulta | Cualquiera | Baja |

Incluir personas que conviven y que no, con y sin hijos, distintas configuraciones de pareja y experiencia con juegos de conversación. Procurar Android e iPhone. Evitar reclutar exclusivamente amistades cercanas, personas que conocen el proyecto o parejas habituadas a conversaciones profundas. No registrar atributos sensibles ni detalles personales innecesarios.

## 3. Preparación previa

- [ ] Verificar acceso al sitio y al formulario directo desde Android e iPhone.
- [ ] Completar un encuentro interno y verificar recepción de un envío de prueba en Netlify Forms; excluirlo del análisis.
- [ ] Verificar que el formulario no envíe nombres de jugadores, preguntas, respuestas ni historial.
- [ ] Comprobar que el campo libre incluya la advertencia de privacidad de la sección 7.
- [ ] Registrar versión/build evaluado y fecha de inicio.
- [ ] Preparar invitaciones individuales y registro de seguimiento separado del feedback.

Estas comprobaciones son tareas pendientes de ejecución, no certificaciones del sitio.

## 4. Mensajes de WhatsApp

### Invitación — día 1

¡Hola! Estoy desarrollando PRESENTES, un proyecto para compartir un rato distinto en pareja, y me gustaría que lo prueben.

Cuando tengan un momento para ustedes, activen el modo «No molestar» y entren acá:

https://presentes-pruebas.netlify.app

Jueguen juntos un rato y, cuando terminen, les pido que completen este formulario cortito:

https://presentes-pruebas.netlify.app/#feedback

No hay respuestas correctas ni incorrectas. Me interesa conocer su experiencia tal cual fue.

¡Gracias por ayudarme!

### Recordatorio — tres días después (día 4)

¡Hola! Les dejo por acá el link de PRESENTES por si todavía no tuvieron un ratito para probarlo.

https://presentes-pruebas.netlify.app

Si ya jugaron, me ayudaría mucho que completen el formulario:

https://presentes-pruebas.netlify.app/#feedback

¡Gracias! Y si algo no les gustó o no funcionó bien, también me sirve muchísimo saberlo.

Enviar individualmente, sin grupos. Recordar solo a quienes no hayan confirmado participación cuando sea posible sin identificar respuestas anónimas. No insistir si declinan.

## 5. Protocolo sin condicionamiento

| No decir | Motivo |
|---|---|
| Está pensado para mejorar la conexión de pareja. | Predispone la evaluación emocional. |
| Empiecen por el modo progresivo. | Condiciona la elección. |
| Hay tres niveles de profundidad. | La interfaz debe comunicarlo. |
| Las preguntas se van poniendo más profundas. | Anticipa la experiencia. |
| Jueguen al menos 20 minutos. | Altera el ritmo natural. |
| Prueben todos los modos. | Convierte el juego en una tarea. |
| Pueden guardar favoritas. | Impide evaluar descubrimiento de funciones. |
| Todavía hay cosas que no funcionan. | Predispone a buscar errores. |
| ¿Les ayudó a conectar más? | Sugiere una respuesta positiva. |
| ¿Qué se respondieron? | Invade la privacidad. |

No observar ni grabar el encuentro. Si solicitan ayuda, registrar primero la dificultad de uso sin información íntima; ofrecer solo la asistencia necesaria y marcar la experiencia como asistida. No exigir duración, número de cartas, modo ni instalación. Si abandonan, invitarlos a evaluar la experiencia igualmente.

## 6. Cronograma

| Día | Actividad |
|---|---|
| 1 | Preparación, selección e invitaciones. |
| 2–3 | Juego libre; recibir incidencias sin intervenir innecesariamente. |
| 4 | Recordatorio, tres días después de la invitación. |
| 5 | Recibir devoluciones y clasificar problemas. |
| 6 | Revisar cobertura y completar muestra si fuera necesario. |
| 7 | Cerrar análisis, informe y decisiones propuestas para 0.2. |

Mantener estable el build salvo problemas críticos. Si se corrige algo, registrar versión y fecha; separar resultados por versión cuando sea posible. No agregar funcionalidades durante la prueba.

## 7. Privacidad

Texto junto al comentario libre:

> Contanos cómo fue la experiencia de jugar. No hace falta que compartas las respuestas a las preguntas ni nada de lo que conversaron durante el encuentro. Eso queda entre ustedes.

Nunca solicitar, registrar, grabar, fotografiar, reenviar ni analizar respuestas a las cartas o conversaciones privadas. No pedir capturas que las expongan. Si llegan espontáneamente, excluirlas del análisis y eliminarlas de los registros de investigación y del servicio de formularios cuando corresponda. No compartirlas con Claude, Gemini ni ChatGPT. No enviar nombres, preguntas, respuestas ni historial del juego a Netlify Forms. Mantener contactos de invitación separados del feedback; no intentar reidentificar respuestas anónimas. Compartir únicamente resultados agregados y descripciones técnicas sin datos personales.

## 8. Indicadores y análisis cuantitativo

| Indicador | Funciona | Revisar | Corregir o investigar |
|---|---:|---:|---:|
| Conversaciones (promedio 1–5) | ≥4,2 | ≥3,5 y <4,2 | <3,5 |
| Facilidad (promedio 1–5) | ≥4,5 | ≥3,8 y <4,5 | <3,8 |
| Volverían a jugar | ≥80% | ≥60% y <80% | <60% |
| Recomendarían | ≥80% | ≥60% y <80% | <60% |
| Pagarían por nuevos mazos | ≥50% | ≥30% y <50% | <30% |
| Ritmo adecuado | ≥80% | ≥60% y <80% | <60% |
| Sin frustraciones relevantes | ≥90% | ≥70% y <90% | <70% |

Calcular promedios sobre respuestas válidas de cada indicador; registrar también distribución de puntuaciones 1–5. Para porcentajes, dividir respuestas positivas por respuestas válidas del indicador y multiplicar por 100. «Tal vez» no cuenta como afirmativa. No convertir respuestas faltantes en negativas ni inventar datos. Informar numerador y denominador, por ejemplo 4/5 (80%). Clasificar ritmo y frustraciones según las opciones reales del formulario, documentando el criterio antes de analizar.

Orden de importancia: conversaciones, intención de volver, facilidad, recomendación, intención de pagar. Un error crítico prevalece sobre los promedios. Menos de cinco devoluciones implica muestra insuficiente. Con cinco parejas una respuesta equivale a 20 puntos porcentuales; con diez, a 10. No generalizar al mercado. La intención de pagar sin precio concreto no equivale a una compra.

Registrar modos probados (nivel fijo, progresivo, aleatorio total, manual), sin cuota ideal. Si se permiten selecciones múltiples, los porcentajes pueden sumar más de 100%. No atribuir diferencias causales a los modos con esta muestra.

Señal favorable: conversaciones ≥4,2, facilidad ≥4,5, intención de volver ≥80%, al menos cinco devoluciones y ausencia de errores críticos conocidos. Interpretar junto con abandonos, asistencia y comentarios; no constituye aprobación automática de producción.

## 9. Análisis cualitativo y prioridades

| Categoría | Qué observar |
|---|---|
| Contenido | Claridad, variedad, intensidad y repetición percibidas, sin registrar respuestas privadas. |
| Navegación | Inicio, configuración, cierre. |
| Mecánica | Turnos, niveles, modos. |
| Ritmo | Transiciones, esperas, interrupciones. |
| Diseño | Legibilidad, contraste, controles. |
| Técnico | Bloqueos, recuperación, offline, compartir. |
| Experiencia | Disfrute, curiosidad, aburrimiento o incomodidad con la dinámica. |
| Comercial | Interés en nuevos mazos y disposición a pagar. |

Agrupar incidencias equivalentes, contar parejas afectadas cuando sea posible sin reidentificar, distinguir hechos de interpretaciones y asociar criterios del Master cuando corresponda.

- **P0:** crítico: impide jugar, pierde datos, compromete privacidad o bloquea el encuentro. Una incidencia confirmada basta. Corregir inmediatamente.
- **P1:** importante: confusión, frustración significativa o abandono; especialmente si afecta a dos o más parejas. Corregir en 0.2.
- **P2:** mejora menor de redacción, diseño o comodidad. Evaluar para 0.2 después de P0/P1.
- **P3:** nueva función o ampliación. Postergar al backlog futuro; identificar primero la necesidad subyacente.

## 10. Plantillas de seguimiento

Registro de invitaciones separado del formulario. Completar dispositivo y estado solo si se conocen; si el feedback es anónimo, llevar el conteo de devoluciones exclusivamente de forma agregada.

| Código | Dispositivo | Estado | Participación confirmada | Ayuda solicitada |
|---|---|---|---|---|
| P-01 | — | Pendiente | — | — |
| P-02 | — | Pendiente | — | — |
| P-03 | — | Pendiente | — | — |
| P-04 | — | Pendiente | — | — |
| P-05 | — | Pendiente | — | — |
| P-06 | — | Pendiente | — | — |
| P-07 | — | Pendiente | — | — |
| P-08 | — | Pendiente | — | — |
| P-09 | — | Pendiente | — | — |
| P-10 | — | Pendiente | — | — |

Estados: pendiente, invitada, aceptó, jugó, no participó. Total de formularios completos: __. No vincular formularios con códigos sin consentimiento.

### Registro de incidencias

| ID | Versión | Categoría | Descripción técnica | Pasos para reproducir | Dispositivo/navegador | Frecuencia | AT/sección Master | Prioridad | Estado |
|---|---|---|---|---|---|---|---|---|---|
| INC-001 | — | — | — | — | — | — | — | — | Pendiente |

No incorporar textos de conversaciones, nombres de jugadores ni capturas con información privada.

## 11. Plantilla de informe final

### PRESENTES — Informe de validación 0.1

**Mazo:** Parejas Soft  
**Período:**  
**Versión/build:**  
**Estado:** Pendiente de aprobación

#### Participación

- Parejas invitadas:
- Parejas participantes:
- Formularios completos:
- Abandonos conocidos:
- Experiencias asistidas conocidas:
- Dispositivos:
- Limitaciones de la muestra:

#### Resultados cuantitativos

| Indicador | Resultado | n válido | Objetivo | Estado |
|---|---|---|---|---|
| Conversaciones | — | — | 4,2/5 | — |
| Facilidad | — | — | 4,5/5 | — |
| Volverían a jugar | — | — | 80% | — |
| Recomendarían | — | — | 80% | — |
| Pagarían | — | — | 50% | — |
| Ritmo adecuado | — | — | 80% | — |
| Sin frustraciones relevantes | — | — | 90% | — |

#### Modos probados

- Nivel fijo:
- Progresivo:
- Aleatorio total:
- Manual:
- Dificultades y conclusiones:

#### Qué funcionó

1. 
2. 
3. 

#### Qué no funcionó

| Problema | Parejas afectadas (si se conoce) | Evidencia no privada | Prioridad |
|---|---|---|---|
| — | — | — | — |

#### Decisiones propuestas para 0.2

| Problema | Corrección propuesta | Responsable | Criterio de aceptación | Master | Prioridad |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

**Mantener sin cambios:**

**Investigar antes de modificar:**

**Postergar para futuras versiones:**

#### Conclusión

- ¿Se validó preliminarmente la propuesta de valor?
- ¿Se pudo jugar sin ayuda?
- ¿Existe intención de reutilización?
- ¿Qué riesgos permanecen?
- ¿Hace falta una segunda ronda?

Decisión propuesta:

- [ ] Continuar con 0.2 priorizando correcciones.
- [ ] Corregir y repetir la validación.
- [ ] Revisar aspectos fundamentales del producto.

**Aprobación del Product Owner:** Pendiente.

**Privacidad:** El informe registra exclusivamente la experiencia de uso. No contiene respuestas a cartas, conversaciones privadas, grabaciones ni información íntima.

## 12. Responsabilidades y cierre

- Alexis: reclutamiento, comunicación, aprobación de decisiones y autorización explícita de producción.
- ChatGPT: consolidación de resultados anonimizados, evaluación de producto, contenido y diseño; propuesta de prioridades.
- Claude: correcciones técnicas aprobadas, código y pruebas automatizadas.
- Gemini: auditoría independiente de incidencias y verificación contra el Master; no modifica archivos.

No confundir validación con parejas con las pruebas técnicas de Android Chrome, iPhone Safari, escritorio, offline, recuperación, concurrencia, actualización y accesibilidad exigidas por el Master. La prueba de usuarios las complementa, no las sustituye. No publicar en producción sin aprobación explícita.

## 13. Alcance y decisiones operativas

Este documento consolida el plan previamente redactado en la conversación y las decisiones de Master 1.1 comunicadas por el responsable. Los perfiles, umbrales y prioridades son propuestas operativas. El recordatorio se fija en el día 4 para respetar tres días completos desde la invitación del día 1. No se ha inspeccionado en vivo el formulario ni verificado la recepción de envíos; las comprobaciones previas son obligatorias antes de iniciar. No se modifica el Master, el código ni el repositorio.
