# Proposal

## Why

En los mundos 2 y 3 se puede seguir sin resolver el reto. Rufo atraviesa la compuerta y la losa de la cueva saltando contra ellas, y cruza el hueco del puente y del camino de huellas saltando justo en el borde. Las specs ya lo prohíben. Pasa también en producción.

## What Changes

- **La caja física de Rufo mide siempre lo mismo**: estirarse o aplastarse cambia solo el dibujo. Así las paredes cerradas lo frenan siempre.
- **El hueco de los puentes pasa de 3,5 a 4,5 baldosas**, más que el salto más apurado. Los otros cuatro tramos pasan de 3,5 a 3,25, de modo que el puente mide lo mismo (17,5) y los recorridos no cambian.

Habilidad educativa: la de cada reto (contar, ordenar, seguir series, reconocer formas), que ya no se puede saltar.

Rendimiento (spec `performance`): sin coste apreciable. El camino de huellas usa una textura pequeña más.

Aislamiento (spec `world-isolation`): solo toca el motor común y los retos; no nombra ningún mundo.

**Fuera de alcance:** la velocidad, el salto y la gravedad de Rufo, y los retos de la barca, el braquiosaurio y el géiser.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: las paredes aguantan los saltos repetidos y los huecos, el salto más apurado.
- `platformer-level`: requisito nuevo de cuerpo de tamaño fijo.

## Impact

- `src/game/fox-body.ts` (nuevo), `LevelScene`, `src/game/levels/types.ts` y `spikes.ts`, y las vistas del puente y del camino de huellas.
