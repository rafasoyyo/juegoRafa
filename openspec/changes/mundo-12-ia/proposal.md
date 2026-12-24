# Proposal

## Why

El pequeño robot del observatorio está despierto, pero no recuerda nada. Rufo le enseña lo aprendido en el viaje: cada nivel vuelve a una época ya visitada y le devuelve un recuerdo. Aquí el niño aprende a enseñar con ejemplos: descubre una regla, encuentra un error y ve que una máquina aprende de lo que le damos y que somos nosotros quienes la corregimos. El mundo 12 sigue al universo en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-12.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «Enséñale al robot», B, «¿Dónde se ha equivocado?», C, «¿Qué dirá el robot?», D, «La regla secreta», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: el robot que imita.
- **Enemigos**: chispas, dron despistado, robot aspirador, sobre movimientos comunes.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En siete, la tercera pregunta usa cálculo o lectura, desde los 5 años.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (12 recuerdos del robot), el final y el castillo «El observatorio».
- **Apertura** al acabar el nivel 12 del universo, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-12.md`.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: los 12 tramos y sus paisajes.
- `platformer-level`: el robot que imita.
- `level-enemies`: tres enemigos nuevos.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/ia/`, `content/levels/ia/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-12/` y `src/learning/quiz/worlds/mundo-12/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. Ninguna escena cambia.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con el robot que imita.

**Depende de** `cuentas-y-lectura-en-la-bandera`, aún sin fusionar, y de estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.
