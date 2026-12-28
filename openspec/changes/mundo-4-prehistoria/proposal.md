# Proposal

## Why

La hoguera de un clan se ha apagado y Rufo le lleva una brasa. Aquí el niño aprende a comparar y medir: qué es más largo, más alto, más pesado o dónde cabe más. El mundo 4 sigue a la isla en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-4.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

**Ya propuesto aparte:** el reto A y el borrador del mundo, en `reto-tronco` (PR #62). Este cambio recoge los pasos 2 a 10 del documento.

## What Changes

- **Retos**: B, «La puerta de las manos», C, «El mamut», D, «Las placas de hielo», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: cuevas a oscuras.
- **Enemigos**: carámbano, murciélagos, dientes de sable, sobre movimientos comunes.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. Desde los 5 años, seis llevan una pregunta de sumas, restas o primeras palabras.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (hogar de 12 piedras), el final y el castillo «El gran hogar».
- **Apertura** al acabar el nivel 12 de la isla, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-4.md`.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: los 12 tramos y sus paisajes.
- `platformer-level`: cuevas a oscuras.
- `level-enemies`: tres enemigos nuevos.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/prehistoria/`, `content/levels/prehistoria/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-4/` y `src/learning/quiz/worlds/mundo-4/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. Ninguna escena cambia. El final de la isla (`src/game/story/hatch-finale.ts`) gana el paso de la cueva, que solo se ve cuando este mundo se puede abrir.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con cuevas a oscuras.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. Las pruebas de la bandera esperan además a `cuentas-y-lectura-en-la-bandera`. No depende del código de ningún otro mundo.

**Excepción:** la escena de la cueva, al final de la isla, se añade en `src/game/worlds/isla/` y en su final. La hace este cambio, porque el mundo 3 ya está terminado.
