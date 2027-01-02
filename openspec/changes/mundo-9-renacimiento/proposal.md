# Proposal

## Why

El viento se ha llevado las 12 páginas del cuaderno del inventor. Rufo las busca por una ciudad de talleres, cúpulas y puentes. Aquí el niño aprende a mirar y representar como un artista: mezclar colores, completar un reflejo y reconocer una cosa vista desde otro lado. El mundo 9 sigue a los caballeros en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-9.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «El taller de pintura», B, «El puente del espejo», C, «La máquina voladora», D, «Los lienzos», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: planear con alas de tela.
- **Rivales propios**: lagartija, tornillo volador, palomas, bote de pintura, león mecánico, gato de los tejados, sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad que sube**: rivales, fosos y grado de cada reto crecen del nivel 1 al 12.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En nueve, la tercera pregunta es de cuentas o de lectura, según la edad.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (cuaderno de 12 dibujos), el final y el castillo «El taller de la inventora».
- **Para que divierta** (`docs/MUNDO-9.md`, «Decisiones»): un poder propio, el pincel que convierte a los rivales en cuadros; 12 amigos escondidos; bocetos que se pintan al pasar y aire caliente que sube a Rufo.
- **Apertura** al acabar el nivel 12 de los caballeros, sin atajo por edad ni `devOnly`.

Habilidad educativa: ver «La idea» en `docs/MUNDO-9.md`.

**Fuera de alcance:** los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: la escalera de dificultad, los 12 tramos y sus paisajes.
- `platformer-level`: planear con alas de tela.
- `level-enemies`: seis enemigos propios y ninguno de otro mundo.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música, efectos y la ayuda de Lalo en voz alta.
- `world-powers`: el pincel mágico.
- `hidden-friends`: los 12 amigos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/renacimiento/`, `content/levels/renacimiento/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-9/` y `src/learning/quiz/worlds/mundo-9/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` su apartado de `LICENSES.md`, los 12 amigos en `scripts/make-friends.mjs` y los audios de Lalo. El poder añade una regla a `src/game/power/`, su dibujo en `portraits.ts` y unas líneas en `LevelScene`.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con planear con alas de tela.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.

El grado de los retos y el tope de rivales con 3-4 años dependen de `escalera-de-dificultad`, que tiene que estar en `dev` antes de cerrar los niveles.
