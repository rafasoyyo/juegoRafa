# Design

## Context

Los movimientos actuales ya son funciones puras del tiempo (`frogState`, `volcanoState`, `trexState`), así que generalizarlos es sobre todo ponerles parámetros.

## Goals / Non-Goals

**Goals:** que un enemigo nuevo no necesite código de movimiento.

**Non-Goals:** cambiar la cantidad de enemigos por nivel o la regla del pinchazo.

## Decisions

### Función pura del tiempo

`motion(t, valores)` da la posición, la postura, el aviso (0 a 1) y si es peligroso. La vista solo dibuja eso.

### El aviso es obligatorio

Los movimientos que caen, asoman o bajan en picado llevan un aviso de 600 ms como mínimo, y no hacen daño mientras avisan.

### El alcance sale del movimiento

`reach` se calcula de los valores, así que la colocación en zonas seguras vale para todos sin escribir nada.

## Risks / Trade-offs

- [Enemigos demasiado parecidos] → Los valores y el dibujo cambian el carácter; si un mundo necesita otro movimiento, lo añade al catálogo en una PR contra `dev`.
