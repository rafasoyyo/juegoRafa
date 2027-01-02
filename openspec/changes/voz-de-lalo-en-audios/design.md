# Design

## Decisions

1. **El nombre del archivo sale del texto** (`clipId`, un hash corto). Si una frase cambia, su audio antiguo deja de usarse solo: nunca se oye una cosa y se lee otra. No hace falta una tabla de correspondencias.
2. **Lista de frases generada por una prueba.** `lalo-clips.test.ts` recorre todos los tipos de prueba y guarda la lista en `scripts/voz-de-lalo/frases.json` (se actualiza con `npx vitest run src/game/audio/lalo-clips.test.ts -u`). La misma prueba exige el audio de todas las frases de los mundos publicados; las de un mundo en construcción pueden faltar, para no frenar su rama.
3. **Generador fuera del juego** (`scripts/voz-de-lalo/generar.py`): hace los audios que falten con el modelo Supertonic 2, voz 8. Da varias tomas de cada frase y se queda con la que mejor entiende un programa de transcripción. El juego no lleva el modelo ni dependencias nuevas.
4. **Web Audio**, con el mismo volumen general y silencio que el resto. Si el audio no se puede cargar, habla el dispositivo.

## Risks

- La licencia del modelo (OpenRAIL-M) no reclama derechos sobre los audios, pero exige avisar de que son generados: está en el bocadillo del adulto y en `LICENSES.md`.
- Este cambio se archiva después de `lalo-lee-la-ayuda`, del que modifica un requisito.
