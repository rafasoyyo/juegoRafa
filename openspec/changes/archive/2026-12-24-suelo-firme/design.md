# Design

## Context

El juego usa el paso variable de la física arcade de Phaser (`fixedStep: false`), necesario para que el movimiento sea continuo a 90 y 120 Hz. Phaser da entonces un solo paso por fotograma, dure lo que dure. A la velocidad máxima de caída (1 920 px/s), un paso de 66 ms son 127 px: más que el suelo (100 px) y que una plataforma (40 px).

## Goals / Non-Goals

**Goals:** que Rufo y la fresa aterricen siempre donde deben, dure lo que dure el fotograma.

**Non-Goals:** cambiar el control ni el paso variable.

## Decisions

1. **Repartir el fotograma en pasos iguales de 20 ms como mucho.** Son 38,4 px a velocidad máxima, menos que los 40 px de una plataforma. A 60 Hz (16,7 ms) queda margen para que las pequeñas variaciones no dupliquen el trabajo.
2. **`customUpdate` de Phaser solo en `LevelScene`**, la única escena con física: la escena llama a `world.update` con el primer paso y a `world.step` con los demás, en el mismo momento del fotograma que antes. No se toca el código de Phaser.
3. **Alternativas descartadas.** `fixedStep: true` da tirones a 90 y 120 Hz. Recortar el tiempo del fotograma haría ir a cámara lenta los dispositivos lentos. Un suelo más grueso no arregla las plataformas ni el borde del mundo.

## Risks / Trade-offs

- [Más trabajo justo cuando el dispositivo va lento] → Phaser ya limita cada fotograma a 200 ms, así que son 10 pasos como mucho, y un paso cuesta muy poco frente al dibujo.
