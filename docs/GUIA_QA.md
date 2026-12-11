# Guía de QA — PRESENTES 0.1 (para Gemini u otro auditor)

**Rol:** auditar y reportar. No modificar archivos de `src/` ni `tests/`. Fuente de verdad: `PRESENTES_MASTER.md`.

## Dónde probar
- Link de `develop` en Netlify (cuando esté). Compartir y modo offline **no** funcionan en el visor de Claude; sí en Netlify.
- Lista de pruebas en dispositivos: `PRUEBAS_DISPOSITIVOS.md`.

## Qué ya está cubierto por pruebas automáticas (no hace falta repetirlo a mano salvo en dispositivo real)
Motor (4 modos, turnos, bloqueo 3 s, no repetición, agotamiento, ciclos, reflexiones), persistencia, migración, propiedad entre pestañas, contenido, importador, encuentro completo, recuperación, dos pestañas, offline, accesibilidad axe, almacenamiento no disponible, cuota llena, encuentro dañado, errores de compartir. Ver `tests/` y `npm test` / `npm run e2e`.

## Dónde más vale buscar
1. iPhone Safari y app instalada en iPhone (Wake Lock, offline, compartir, teclado sobre los campos).
2. Android Chrome instalada: actualización con encuentro guardado (#13), volver desde segundo plano, rotar pantalla.
3. Lectores de pantalla reales (VoiceOver, TalkBack).
4. Textos: tono rioplatense, errores de tipeo, mensajes confusos.
5. Casos límite de reglas que no estén en los tests (proponerlos como caso de prueba).

## Formato de cada reporte
```
Título: [pantalla] qué pasa, en una línea
Severidad: bloqueante | alta | media | baja
Dispositivo / sistema / navegador / instalada o no:
Versión (Información → Versión):
Pasos:
  1.
  2.
Resultado esperado (citar AT-xx o sección del Master):
Resultado obtenido:
Captura o video:
¿Se repite siempre?:
```
- **Bloqueante:** no se puede jugar, se pierden datos o se repiten preguntas sin autorización.
- **Alta:** incumple una regla aprobada del Master.
- **Media:** funciona pero confunde o se ve distinto a la referencia aprobada.
- **Baja:** detalle visual o de texto.

Una sugerencia que no es incumplimiento del Master se reporta aparte como **propuesta**, no como bug.
