# Design

## Context

La melodía `level`, los fosos y las plataformas son comunes. Lo que cambia de un mundo a otro debe ser una opción de su definición o de su paisaje, nunca una pregunta por el mundo.

## Goals / Non-Goals

**Goals:** que un mundo tenga su música, sus grietas y sus lajas sin tocar el motor.

**Non-Goals:** cambiar cómo se juega un foso o una plataforma, y dar música propia al mapa.

## Decisions

### Las melodías se dan de alta como los efectos

`TRACK_IDS` en `mundo-N/kinds.ts` y `TRACKS` en `mundo-N/data.ts`, con el prefijo del mundo. `WorldDef.music` elige una; sin ella suena `level`. El castillo usa la misma. Las pruebas exigen lo mismo que a las comunes (Do mayor pentatónico, sin agudos extremos) y compases enteros con las voces igual de largas, para que el bucle no salte. *Alternativa descartada:* cambiar solo el tempo de la melodía común, que no distingue un mundo de otro.

### La grieta y la laja son solo un dibujo

La grieta mide y se comporta como los pinchos: misma profundidad, misma altura de las puntas, mismo rebote y una galleta menos. La laja ocupa lo mismo que el tronco. Por eso la validación de los niveles no cambia. Las dos llevan color fijo de piedra o hielo, y la laja, encima, la nieve o la hierba de su paisaje.

### El efecto se suma al aviso

`sinkSfx` suena junto con `nope`, no en su lugar: el aviso de fallo sigue siendo el mismo en todo el juego.
