# Proposal

## Why

Rafael necesita enseñar y probar cualquier mundo y cualquier fase sin jugar antes todas las anteriores, también en el juego publicado y en cualquier dispositivo. Hoy solo se consigue jugando o con un perfil de más edad, que abre únicamente los mundos 2 y 3.

## What Changes

- Tocar 7 veces seguidas el número de versión de la pantalla de inicio muestra un aviso para el adulto: «¿Abrir todos los mundos y fases?», con un botón de sí y otro de no.
- Con el sí, todos los mundos, niveles y castillos de esta versión se pueden abrir, con cualquier perfil. Un candado abierto junto al número de versión lo indica.
- Repetir el gesto en la pantalla de inicio pregunta si se cierran y devuelve los candados.
- No se guarda: al recargar o reabrir el juego vuelven los candados de siempre (Rafael, 2-1-2027).
- Activarlo no cambia galletas, estrellas ni progreso. Lo que se juegue mientras está activo sí se guarda en el perfil, como siempre.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta. Un texto, un icono y un aviso en la pantalla de inicio; en el mapa, los mismos botones con otro color.

Aislamiento (spec `world-isolation`): no toca la carpeta de ningún mundo ni nombra ninguno. Solo motor común: `state.ts`, `worlds/access.ts` y las escenas de inicio y del mapa.

**Fuera de alcance:** los mundos en construcción (`gate.devOnly`), que en el juego publicado siguen sin existir; regalar galletas, complementos, amigos o medallas; y el panel de padres.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `world-map`: gesto oculto, modo con todo abierto y pantalla de inicio.
- `visual-style`: el aviso para el adulto puede llevar palabras.
- `pwa-hosting`: qué pasa al tocar el número de versión.

## Impact

- `src/game/state.ts`, `src/game/worlds/access.ts`, `src/game/ui/tap-run.ts`, `src/game/ui/adult-question.ts`, `src/game/scenes/{Boot,Title,Map}Scene.ts`, `public/assets/` y `CHANGELOG.md`.
- Los deltas de «Sin texto que leer» y «La versión se ve en la pantalla de inicio» parten de los de `iconos-de-los-mundos-1-a-3` y `versiones-automaticas`: este cambio se archiva después de esos dos.
