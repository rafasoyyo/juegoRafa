# Design

## Context

El salto del zorro es un dato (`JumpProfile`): `LevelScene.applyJump` lo cambia al pisar, según las novedades del nivel. El salto normal levanta los pies 194 px y corre a 352 px/s. Las puertas miden 450 px y los huecos 4,5 baldosas (378 px), hechos a la medida de ese salto (cambio `retos-sin-atajos`).

Con la fresa los pies suben 290 px: desde encima de un bloque de reto (225 px) llegan a 515 px, por encima de la puerta. El salto más apurado cruza 495 px, más que el hueco.

## Goals / Non-Goals

**Goals:** 1,25 de carrera y 1,5 de altura con la fresa, y que ningún reto se pueda saltar.

**Non-Goals:** cambiar los niveles o las medidas de los retos.

## Decisions

- **1,5 es la altura, no el impulso.** El impulso se multiplica por √1,5 (1,22) y la gravedad no cambia. Con 1,5 de impulso la altura sería 2,25 veces la normal y Rufo se saldría de la pantalla.
- **Se aplica sobre el salto del tramo** (`boostedJump`), así que también vale donde una novedad ya lo cambia.
- **Salto normal cerca de un reto cerrado.** Va desde `BOOST_CLEAR` (4 baldosas) antes de la zona del reto hasta su final, mientras no esté resuelto o le quede algún hueco. Cuatro baldosas bastan para que un salto con la fresa dado justo antes, incluso desde un bloque en lo alto de una plataforma, caiga antes de la puerta o del agua. Una prueba lo mide. Alternativas descartadas: agrandar puertas y huecos, que obliga a rehacer los recorridos de cinco mundos y no cabe en pantalla; y un tope invisible, que Rafael ya descartó en `retos-sin-atajos`.
- **El cambio es al pisar**, como con las novedades: el arco nunca se corta en el aire.

## Risks / Trade-offs

- En los mundos 2 a 5, parte de los 8 s puede pasar dentro de un reto, donde no se nota la carrera. Fuera de ellos, y en todo el mundo 1, se nota siempre.
- Desde un bloque en lo alto de una plataforma, la cabeza de Rufo toca el borde de arriba de la pantalla y el salto se queda ahí. Así no se pierde de vista.
- Con la fresa se llega a las plataformas altas de Egipto sin empujar el sillar. No es un reto y no se salta ninguna pregunta: queda como premio.
