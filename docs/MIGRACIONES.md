# Cómo cambiar la base de datos sin perder datos de jugadores (AT-46)

1. Nunca editar `this.version(1)` en `src/database/db.ts`. Agregar `this.version(N + 1).stores({...})` con **solo las tablas que cambian**, y `.upgrade(tx => ...)` si hay que transformar datos.
2. Nunca borrar tablas ni campos con datos de jugadores (favoritas, historial, reflexiones, nombres, encuentro activo) sin una resolución aprobada.
3. Si cambia la forma del encuentro guardado, subir `schema` en `SessionState` y agregar la conversión del anterior en `isSessionUsable` / una función de migración. Un encuentro que no se puede convertir se descarta como dañado, sin tocar lo demás.
4. Copiar `tests/database/migration.test.ts` con el cambio real: datos de la versión anterior → abrir la nueva → comprobar que todo sigue.
5. Probar en dispositivo real: app instalada con datos, publicar en `develop`, abrir, verificar favoritas, historial y recuperación (PRUEBAS_DISPOSITIVOS.md #13).

Comprobado en pruebas:
- Una pestaña vieja abierta no bloquea la migración: Dexie la cierra al detectar la versión nueva (y la app muestra la pantalla de otra pestaña).
- Rollback de hosting: el código anterior abre la base ya migrada y lee/escribe sin borrar nada. Aun así, si un cambio no es compatible hacia atrás, preferir corregir hacia adelante (Master §6).
