# Proposal

## Why

Rafael pidió el 28 de diciembre de 2026 que cada mundo a partir del 4 tenga rivales acordes a su tema y que la dificultad de las fases vaya aumentando. La regla está en «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. Hoy los recorridos crecen en retos, fosos y rivales, pero un reto es igual de difícil en el nivel 1 que en el 12, y nada comprueba que un mundo no sea más fácil que el anterior.

## What Changes

- Cada reto de los mundos 4 en adelante recibe un **grado** (1, 2 o 3) según el nivel, y lo aplica dentro de los límites de cada edad.
- Con 3-4 años, como mucho cuatro rivales por nivel y sin el más difícil del mundo.
- Una prueba común vigila que los rivales y los fosos no bajen de un nivel al siguiente ni de un mundo al siguiente, y que ningún mundo desde el 4 use rivales de otro.

Habilidad educativa: la misma de cada reto, con pasos más pequeños entre lo fácil y lo difícil.

**Fuera de alcance:** los mundos 1 a 3, que no cambian; los rivales y los números de cada mundo, que van en su propio cambio; y la dificultad que se adapta a los aciertos del niño.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `level-enemies`: rivales propios de cada mundo, cantidad por nivel y tope con 3-4 años.
- `course-challenges`: grado de cada reto.
- `level-courses`: dificultad que sube en el mundo y de un mundo al siguiente.

## Impact

**Compartido** (spec `world-isolation`): `src/game/enemies/enemy-layout.ts`, las cuatro piezas de `src/game/challenges/pieces/`, la llamada de `LevelScene`, la opción `risingDifficulty` de `WorldDef`, `src/game/worlds/difficulty.ts` y `src/game/worlds/worlds.test.ts`.

**Mundos en marcha**: los retos del 4 y del 5 que no usen el grado siguen igual.

**Rendimiento** (spec `performance`): no afecta. Todo se decide al abrir el nivel.

**Depende de** `piezas-de-reto` y `movimientos-de-enemigo`, ya en `dev`.
