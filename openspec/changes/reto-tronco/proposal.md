# Proposal

## Why

Paso 1 del plan del mundo 4 (`docs/MUNDO-4.md`, «A. El tronco del barranco»): comparar y medir entran en el recorrido de la prehistoria. El niño compara el ancho de un barranco con el largo de unos troncos y ve al momento si el que eligió llega de un borde al otro. Se construye antes que los retos B, C y D porque la prueba con niños (★ del plan) decide cómo siguen los demás.

## What Changes

- **Reto A de la prehistoria, «El tronco del barranco»**: un cartel de piedra muestra el ancho del barranco con una línea de ocre entre dos marcas, y cada bloque lleva dibujado un tronco a la misma escala. Al golpear el que mide justo eso, el tronco rueda, encaja en las dos muescas y se puede cruzar.
- **El barranco mide de verdad lo que dice el cartel**: 3 o 4 manos de ancho. Los dos anchos son más de lo que alcanza el salto más apurado.
- **Según la edad**: 3-4 años, dos troncos muy distintos; 5-6 años, tres parecidos y alineados; 7-8 años, el ancho se da en manos y los troncos, sin alinear, llevan una marca por mano.
- **Escalera de fallos de A**: el tronco corto cae al fondo o el largo choca, y vuelve a su bloque; luego una mano de ocre mide el barranco y los troncos palmo a palmo; al tercer fallo Lalo señala el bloque y el tronco se coloca solo.
- **Demostración de Lalo** en el primer reto del nivel 1.
- **Sonidos** de madera (el tronco que encaja) y de palmo (cada mano que mide).
- **Borrador del mundo 4** (`prehistoria`) con `gate.devOnly`: la hoguera del selector abre su nivel 1, con tres troncos, solo en desarrollo. En el juego publicado sigue temblando.

Habilidad educativa: **medida** (comparar largos y medir repitiendo una unidad), con **cantidad** hasta 5 en la franja de 7-8 años.

**Fuera de alcance:** los retos B, C y D (pasos 2 a 4), la penumbra y las antorchas (paso 5), los enemigos del hielo (paso 6), las pruebas de la bandera propias (paso 7; mientras tanto, «De pequeño a grande»), el hogar de 12 piedras y el final (paso 8), el castillo (paso 9), y los 12 recorridos, los ambientes, el mapa definitivo y la pintora que entrega la brasa (paso 10).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: reto A de la prehistoria, con sus franjas de edad y su escalera de fallos.
- `level-courses`: troncos del barranco en los datos del recorrido y su zona.
- `game-audio`: golpe de madera y palmo.
- `world-map`: la prehistoria en construcción, solo en desarrollo.

## Impact

**Propio del mundo** (carpetas nuevas): `src/game/worlds/prehistoria/index.ts` y `content/levels/prehistoria/nivel-1.json`.

**Fuera de sus carpetas** (spec `world-isolation`; solo registros y piezas comunes):

- `src/learning/challenges/trunk.ts` y sus pruebas (nuevos): la lógica pura del reto.
- `src/game/challenges/trunk-challenge-view.ts` (nuevo) y su entrada en `registry.ts`.
- `src/game/levels/types.ts`: el tipo `trunk`, su geometría y su entrada en `CHALLENGE_SHAPES`.
- `src/game/audio/sfx.ts`: los dos efectos.
- `src/game/worlds/registry.ts`: alta del mundo y fin de su hueco en `UPCOMING`.
- Pruebas que enumeran mundos o tipos de reto: `worlds.test.ts` y `spikes.test.ts`.

Ninguna escena cambia y los mundos 1 a 3 se juegan igual.

**Rendimiento** (spec `performance`): afecta, porque añade un reto. El barranco, el cartel y los bloques se dibujan una vez y se hornean en imágenes; las animaciones mueven imágenes y no crean objetos en cada fotograma. Se mide el nivel 1 con el presupuesto de la spec.

**Dependencia:** la rama `mundo4` va por detrás de `dev`. Antes de programar se trae `dev`, que ya incluye los huecos de 4,5 baldosas de `retos-sin-atajos`.
