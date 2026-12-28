# Design

## Context

Un salto entero levanta los pies unos 185 px y dura 0,73 s. Para pasar, los pies tienen que ir por encima de la caja del enemigo mientras Rufo recorre el ancho de esa caja más el suyo (56 px). Con la caja de 120×96 px del tiranosaurio, eso ocupa casi todo el tiempo que el salto pasa a esa altura.

Tiempo para acertar con el despegue, a 60 fotogramas por segundo:

| Caja | Parado | De frente | Se aleja | Parado, toque de 0,1 s |
|---|---|---|---|---|
| Tiranosaurio antes, 120×96 a 55 px/s | 0,02 s | 0,08 s | 0 | 0 |
| Tiranosaurio ahora, 72×48 a 40 px/s | 0,29 s | 0,32 s | 0,24 s | 0,10 s |
| Erizo, 48×30 a 60 px/s | 0,39 s | 0,43 s | 0,33 s | 0,22 s |

En el juego, a 844×390, el tiranosaurio de ahora da 0,27 s parado, 0,32 s de frente, 0,25 s alejándose y 0,085 s parado con el toque corto.

## Goals / Non-Goals

**Goals:** que un niño salte a los enemigos grandes sin tener que afinar; que un enemigo nuevo no pueda repetir el fallo.

**Non-Goals:** tocar el salto de Rufo o el reparto de enemigos.

## Decisions

- **Encoger dibujo y caja a la vez** (dibujo de 280×136 a 185×90 px). Encoger solo la caja dejaría a Rufo atravesando el lomo sin pincharse, y el animal seguiría pareciendo imposible. El dibujo sigue siendo bastante más grande que el del erizo.
- **Caminar a 40 px/s en vez de 55.** Importa al alejarse, que es cuando el salto se queda corto.
- **Mínimos de la regla:** 0,2 s con el salto entero en cualquier sentido y 0,08 s con un toque de 0,1 s y el enemigo parado. Los cumplen con holgura los demás enemigos que se saltan.
- **Medida en `jump-margin.ts`**, sin Phaser, que avanza fotograma a fotograma como el motor. Las constantes del salto corto pasan a `level-course.ts` para que la escena y la medida usen las mismas.
- Alternativa descartada: un salto más alto. Cambiaría lo que se alcanza en todos los niveles y abriría atajos en los retos.

## Risks / Trade-offs

- El tiranosaurio impone menos. Se compensa con el rugido y el temblor, que no cambian.
- Ocupa menos sitio en su tramo, así que puede salir algo más cerca de sus extremos; el margen con bloques, fosos y retos es el de siempre.
