# Proposal

## Why

Los mundos 4 a 12 llegan cuando el niño ya ha crecido con el juego. Rafael decidió el 24 de diciembre de 2026 que las pruebas de la bandera puedan incluir, a partir del mundo 4, sumas, restas y pruebas para niños que empiezan a leer, y a partir del 8, multiplicaciones, divisiones y pruebas para niños que saben leer. Hoy las specs prohíben cualquier palabra en pantalla. Hace falta una regla común para que los nueve mundos lo hagan igual y ningún niño se quede atascado por no leer.

## What Changes

- La prueba de la bandera puede llevar una operación o palabras como contenido de su tercera pregunta, según el mundo y la edad.
- Dos dibujos comunes de pregunta: la operación y la palabra, cada uno con su pista.
- Cada mundo declara qué admite en su definición, y una prueba automática lo vigila.
- La consigna sigue sin texto en todo el juego.

Habilidad educativa: cantidad, número y letras (suma, resta, multiplicación, división y primera lectura).

**Fuera de alcance:** qué pruebas de cada mundo las usan (va en el cambio de cada mundo), los mundos 1 a 3, los retos del recorrido, la voz grabada y enseñar el sonido de las letras.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `flag-quiz`: cuentas y lectura por mundo y edad, y su pista.
- `visual-style`: la excepción a «sin texto que leer».

## Impact

**Compartido** (spec `world-isolation`): `src/learning/quiz/types.ts` (dos tipos de dibujo), archivos nuevos `src/learning/quiz/sums.ts`, `words.ts` y `skills.ts`, `src/learning/quiz/run.ts` (cuándo sale su pista), `castle-quiz.ts` (la última pregunta), `src/game/ui/quiz/` y `QuizScene` (cómo se dibujan) y un campo opcional en `WorldDef`. Ninguna escena pregunta en qué mundo está.

**Rendimiento** (spec `performance`): no afecta al recorrido; la prueba se juega con el nivel parado. Los textos se crean al abrir la pregunta y se sueltan al cerrarla.

**Depende de** `altas-por-mundo`, ya en `dev`. Debe estar en `dev` antes del grupo de pruebas de cada mundo.
