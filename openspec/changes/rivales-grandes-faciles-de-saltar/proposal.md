# Proposal

## Why

Rafael no consigue saltar el tiranosaurio de la isla, y el dientes de sable de la prehistoria le cuesta. Medido con la física del juego, corriendo y con el salto bien apretado, el tiranosaurio parado solo deja 0,02 s para acertar con el despegue; si se aleja andando, no se puede saltar. Con un toque corto del botón, como los de un niño, no se salta nunca. El erizo deja 0,39 s.

## What Changes

- El tiranosaurio es más pequeño (dibujo y zona de choque) y camina más despacio. Se salta parado, de frente y cuando se aleja, también con un toque corto si está parado.
- Regla común: todo enemigo que se pasa saltando deja un margen mínimo, y una prueba lo mide con la física real.
- No cambian el rugido, las galletas, las estrellas, ni cuántos enemigos salen ni desde qué nivel.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta; es la misma imagen, dibujada más pequeña.

Aislamiento (spec `world-isolation`): la regla y su medida son comunes y no nombran ningún mundo. El dientes de sable se ajusta en la rama `mundo4`, dentro de `mundo-4-prehistoria`.

**Fuera de alcance:** cambiar el salto de Rufo, que afectaría a todos los niveles.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `level-enemies`: margen mínimo para saltar a los enemigos y tiranosaurio que se salta en cualquier sentido.

## Impact

- `src/game/enemies/` (`enemy-motion.ts`, `enemy-layout.ts`, `enemy-views.ts` y el nuevo `jump-margin.ts` con su prueba), `src/game/level-course.ts`, `src/game/scenes/LevelScene.ts` (solo usa las constantes del salto corto desde `level-course`), `docs/MUNDO-3.md` y `CHANGELOG.md`.
