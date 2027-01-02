# Programar los mundos 4 a 12 en paralelo

Guía para repartir los mundos entre varios agentes. Qué se hace en cada mundo está en su `docs/MUNDO-N.md` y en su propuesta de OpenSpec; aquí está el orden, el reparto y las reglas para que no choquen.

Borrador del 24 de diciembre de 2026, pendiente de aprobar. No hay código todavía.

## En tres oleadas

| Oleada | Qué se hace | Agentes a la vez | Rama y destino |
|---|---|---|---|
| 0 | `altas-por-mundo` | 1 | rama propia → `dev` |
| 1 | Las otras seis piezas comunes | hasta 6 | una rama por pieza → `dev` |
| 2 | Los nueve mundos | hasta 9, y más si se reparte un mundo | `mundoN-<cambio>` → `mundoN` |

Sin las oleadas 0 y 1, los nueve mundos tocarían las mismas líneas de los mismos archivos y cada uno haría su versión de la puerta, el hueco y las piedras.

`previews-de-los-doce-mundos` no depende de nada y puede ir a la vez que la oleada 0.

## Las piezas comunes

| Cambio de OpenSpec | Qué resuelve | Quién lo necesita |
|---|---|---|
| `altas-por-mundo` | Cada mundo escribe en sus archivos, no en listas comunes | Todos |
| `mapa-de-doce-mundos` | Selector que se desliza, metas y finales por mundo, y poder probar un mundo sin tener el anterior | Todos |
| `novedades-de-nivel` | La novedad de cada mundo se añade sin tocar la escena del nivel | Todos |
| `piezas-de-reto` | Puerta, hueco, transporte y piedras, con su escalera de fallos | Todos |
| `movimientos-de-enemigo` | Ocho movimientos con aviso | Todos |
| `carga-por-mundo` | El juego no tarda más en arrancar por tener 12 mundos | Todos |
| `cuentas-y-lectura-en-la-bandera` | Operaciones y palabras en la prueba de la bandera, con las mismas reglas, dibujo y pista en todos | Todos, antes de su grupo de pruebas |
| `escalera-de-dificultad` | Grado de cada reto, tope de rivales con 3-4 años y pruebas que vigilan que la dificultad suba | Todos, antes de sus niveles definitivos |
| `musica-y-suelo-por-mundo` | Melodía de nivel propia (`music`), grietas de hielo (`pit: 'ice'`), lajas de piedra (`platform: 'slab'`) y efecto de la piedra que se hunde (`sinkSfx`) | El que lo quiera; el 4 lo usa todo |
| `previews-de-los-doce-mundos` | Probar cada mundo en la tablet desde su enlace | Todos |

En la oleada 1, `mapa-de-doce-mundos` y `carga-por-mundo` tocan los dos el registro de mundos, y `novedades-de-nivel` y `piezas-de-reto` leen los dos la zona de los retos. Son cruces pequeños: el segundo en fusionarse trae `dev` antes.

## Qué usa cada mundo

| Mundo | Carpeta | Retos A, B, C y D | Novedad (dato) | Enemigos |
|---|---|---|---|---|
| 4. Prehistoria | `prehistoria` | `trunk`, `hand-door`, `mammoth`, `ice-floes` | Cuevas a oscuras (`penumbra`) | `woolly-rhino`, `raven`, `icicle`, `cave-bat`, `sabertooth` |
| 5. Egipcios | `egipto` | `sign-door`, `scribe-bridge`, `nile-boat`, `temple-slabs` | Bloques que se empujan (`empujables`) | `scarab`, `cobra`, `dust-devil`, `nile-croc`, `pied-kingfisher`, `nile-kite` |
| 6. Romanos | `roma` | `legion-rows`, `arch-stones`, `market-cart`, `road-slabs` | Dos caminos a la vez (`caminos`) | `harbor-rat`, `magpie`, `goose`, `amphora`, `boar`, `guard-dog` |
| 7. Árabes | `arabes` | `souk-scale`, `coin-gate`, `caravan`, `fountain-tiles` | Surtidores que elevan (`surtidores`) | `jerboa`, `locust`, `scorpion`, `brazier`, `falcon`, `water-peacock` |
| 8. Caballeros | `caballeros` | `split-shield`, `drawbridge`, `feast-cake`, `giant-board` | Tramos a caballo (`caballo`) | `ram`, `dragonfly`, `dummy`, `hay-bale`, `dragon-kite`, `walking-armor` |
| 9. Renacimiento | `renacimiento` | `paint-studio`, `mirror-bridge`, `flying-machine`, `canvases` | Planear con alas de tela (`alas`) | `lizard`, `air-screw`, `pigeon`, `paint-pot`, `clock-lion`, `roof-cat` |
| 10. Inventos y revolución industrial | `inventos` | `gears`, `light-bridge`, `steam-train`, `factory-belt` | Cintas y ruedas en marcha (`cintas`) | `windup-mouse`, `lamp-moth`, `steam-cart`, `valve`, `drop-hammer`, `iron-bull` |
| 11. Universo | `universo` | `arrow-robot`, `ship-lights`, `shuttle`, `asteroids` | Gravedad baja (`gravedad`) | `cargo-rover`, `eye-probe`, `satellite`, `meteor`, `patrol-bot`, `little-comet` |
| 12. Inteligencia artificial | `ia` | `teach-robot`, `fix-robot`, `predict-robot`, `secret-rule` | El robot que imita (`companero`) | `glitch-bug`, `winged-mail`, `spark`, `lost-drone`, `vacuum-bot`, `claw-arm` |

Los nombres de esta tabla, y los de ambientes y pruebas del `design.md` de cada mundo, están reservados. Se ha comprobado que ninguno se repite entre mundos ni con los del juego actual. Un nombre nuevo lleva delante el de su mundo.

## Rivales y dificultad

La regla está en «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. Al programar un mundo:

- En `enemies.kinds` de su definición, solo rivales suyos. Ni `hedgehog` ni `bee`.
- `perLevel`, `spikesPerLevel` y `narrowSpikesUntil`, con los números de «Cómo sube la dificultad» de su `docs/MUNDO-N.md`.
- `risingDifficulty: true` en su definición, cuando tenga ya sus números y sus rivales. Es obligatorio para quitar `gate.devOnly`. Activa tres cosas:
  - Con 3-4 años salen como mucho cuatro rivales y ninguno que llegue en el nivel 10 o después. El mundo no hace nada.
  - `worlds.test.ts` falla si los rivales, los fosos o los retos bajan de un nivel al siguiente, si los rivales o los fosos bajan respecto a un mundo anterior, o si un rival no es suyo.
  - El `planner` de cada reto recibe su grado (1, 2 o 3) como tercer dato: `planner: each((band, rng, grade = 2) => …)`. Con más grado, las respuestas malas se parecen más a la buena. No cambia los límites de la edad, el número de opciones ni las pistas. Un reto que no lo use sigue igual.

## Amigos, poder y paisaje que responde

Todo mundo que se publica trae estas tres cosas en sus datos, y el motor hace el resto (cambio `diversion`):

- **Amigos:** `friends` en su definición, con un animal por nivel y en orden. Ninguno puede repetirse en otro mundo ni ser uno de sus rivales, y debe tener sentido que salga de una mata. El dibujo va en `public/assets/svg/friends/<id>/<amigo>.svg`; se hace con `scripts/make-friends.mjs` o a mano. Las matas se colocan solas; `bush` les da color.
- **Poder:** `power: { effect, item }`. Los efectos están en `src/game/power/world-power.ts`. Si el mundo necesita otro, se añade allí una entrada, con su dibujo en `power-views.ts`. Ningún poder puede servir para saltarse un reto: cerca de ellos se pliega solo, y `world-power.test.ts` lo comprueba. El mundo 9 ya planea con sus alas (`alas`), así que su poder debe ser otra cosa.
- **Paisaje:** `drop` en el alta de cada dibujo del paisaje dice qué suelta al tocarlo (`src/game/levels/touch-drops.ts`). Sin él, suelta hojitas del color del suelo.

## Cuentas y lectura en una prueba

La tercera pregunta de una prueba se monta con las piezas comunes:

- En la definición del mundo, `quizSkills`: por ejemplo, `{ sums: 'add', reading: 'words', max: { medium: 5, big: 10 } }`.
- **Cuentas** (`src/learning/quiz/sums.ts`): `makeOperation` saca una cuenta dentro de los límites y `operationQuestion` monta la pregunta con la cosa que se cuenta.
- **Lectura** (`words.ts`): `readingQuestion` con la lista cerrada de la prueba, de textos en minúscula y su dibujo.
- **Vista propia o respuestas con cuentas**: usar los dibujos `operation` y `word` y la pista `reveal`. La vista se dibuja con `revealQuestion` cuando `state().revealed` es cierto.
- **Repasos**: `reviewQuestion(preguntas, esLaUltima)` elige la pregunta que entra (`skills.ts`). En el castillo ya está puesto.
- `src/game/worlds/quiz-skills.test.ts` comprueba los límites de cada mundo registrado.
- Para verlas: `npm run dev` y, en la consola, `__cuentas()`, `__cuentas('medium')`, `__lectura()` o `__lectura('medium')`.

## Ramas

- Cada mundo tiene su rama, con su nombre: `mundo4`, `mundo5`… hasta `mundo12`.
- Cada cambio va en `mundoN-<cambio>`, nacida de `mundoN`, con su PR contra `mundoN`.
- Las piezas comunes van contra `dev`. Al acabar la oleada 1, cada `mundoN` trae `dev`.
- Cuando un mundo está completo, una PR de `mundoN` a `dev`. **El orden de fusión da igual**: el mundo llega con `devOnly` y en el juego publicado su botón tiembla.
- **Los mundos se abren en orden, del 4 al 12**, quitando `devOnly` cuando el anterior ya está abierto y Rafael lo pide.

## Reparto dentro de un mundo

Cada grupo de `tasks.md` es una rama y una PR. Un agente puede hacer el mundo entero, o repartirse así:

1. **Primero, uno solo**: el borrador del mundo, con un nivel de prueba.
2. **A la vez**: los cuatro retos, la novedad, los enemigos, las pruebas de la bandera (dos partes) y el mapa con su final.
3. **Al final, uno solo**: el castillo, los 12 niveles, los paisajes, el sonido y la comprobación completa.

## Reglas para cada agente

1. Leer `AGENTS.md`, esta guía, `docs/MUNDO-N.md` y `openspec/changes/mundo-N-<id>/`.
   En las pruebas de la bandera, seguir «Cuentas y lectura en la bandera» de `docs/PLAN-MUNDOS.md`.
2. Tocar solo la carpeta de su mundo, sus archivos nuevos, sus carpetas de altas (`src/game/mechanics/mundo-N/` y `src/learning/quiz/worlds/mundo-N/`), su línea de `registry.ts` y su apartado de `LICENSES.md`.
3. Si falta algo en una pieza común, no arreglarlo en la rama del mundo: PR pequeña contra `dev`, y avisar.
4. No importar nada de otro mundo ni esperar a que exista.
5. Si la propuesta y el documento discrepan, preguntar.
6. Marcar cada tarea al cumplir su verificación. Antes de la PR, `npm test` y `npm run build`.
7. Traer `dev` a `mundoN` con cada pieza común que cambie.

### Encargo para copiar

> Programa el grupo G de `openspec/changes/mundo-N-<id>/tasks.md` con la skill `openspec-apply-change`. Trabaja en la rama que dice el grupo, nacida de `mundoN`, y abre la PR contra `mundoN`. Sigue `docs/MUNDOS-EN-PARALELO.md`. No toques archivos de otros mundos ni piezas comunes.

## Lo que se pierde al ir en paralelo

- **La prueba con niños llega tarde.** El plan era probar el primer reto de cada mundo antes de seguir. En paralelo, un problema de comprensión puede repetirse en nueve mundos. Para reducirlo: programar primero el reto del tronco del mundo 4 sobre la pieza común y probarlo con niños antes de la oleada 2.
- **Rafael tendrá que revisar mucho a la vez.** Conviene empezar la oleada 2 con dos o tres mundos y seguir con los demás cuando esos vayan bien.
- **Los mundos 5 a 10 y 12 no tienen boceto.** Sus documentos describen el dibujo, pero nadie lo ha visto. El boceto de cada uno se aprueba antes de dibujar sus paisajes y personajes; los retos, las pruebas y la novedad no necesitan esperar.
- **El mundo 11** depende de que se apruebe su documento (PR #37).

## Propuestas

| Dónde | Qué |
|---|---|
| `openspec/changes/` en `dev` | Los siete cambios comunes |
| `openspec/changes/reto-tronco/` en `mundo4` | El reto A de la prehistoria (PR #62) |
| `openspec/changes/mundo-N-<id>/` en cada `mundoN` | El mundo completo |

Al archivar, los comunes van primero y los mundos después, en el orden en que se fusionen.
