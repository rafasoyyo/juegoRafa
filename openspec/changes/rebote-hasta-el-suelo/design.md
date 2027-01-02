# Design

## Context

`LevelScene.knock` lanza a Rufo y guarda `knockUntil` (300 ms). `spikeRebound` ya dice si sigue en el aire tras rebotar en un foso, pero solo se usaba para conservar el arco cuando el niño no toca nada.

## Goals / Non-Goals

**Goals:** que el rebote acabe siempre fuera del foso, pulse lo que pulse el niño.

**Non-Goals:** cambiar el arco del rebote o el choque con los enemigos.

## Decisions

- **Sin control mientras `spikeRebound` y en el aire.** Lo decide `reboundLocked` en `spikes.ts`, sin Phaser, para poder probarlo. Alternativa descartada: alargar `KNOCK_MS`, porque también frenaría a Rufo tras chocar con un enemigo y no valdría en los tramos con otra gravedad, donde el vuelo dura más.
- **El salto pulsado durante el rebote no se guarda.** Así Rufo no salta solo al aterrizar.

## Risks / Trade-offs

- El niño pasa unos 0,56 s sin control en vez de 0,3 s. Es el tiempo que Rufo tarda en caer fuera, y se ve volando.
- Con un ritmo de pulsación exacto, que coincida siempre con el vuelo, Rufo puede caer varias veces seguidas aunque cada rebote acabe fuera (hasta 13 en 12 s en la prueba). Con ritmos irregulares, como los de un niño, sale tras una o dos caídas.
