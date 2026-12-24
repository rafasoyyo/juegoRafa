# Design

## Context

Phaser escala el cuerpo físico con el sprite. Al aterrizar, el dibujo se ensancha un 18 %: pegado a una pared, el cuerpo queda metido en ella más de lo que Phaser corrige en un paso y deja de chocar. En los puentes, el hueco medía 294 px. Un salto en llano recorre 258 px, pero saltando tarde se suman medio cuerpo en cada borde (56 px) y el margen para saltar tras dejar el borde (35 px): 349 px.

## Goals / Non-Goals

**Goals:** que ningún reto con pared o hueco se pase sin resolverlo.

**Non-Goals:** cambiar el control de Rufo ni recolocar los niveles.

## Decisions

1. **Compensar la escala en el cuerpo.** Cada vez que cambia la escala del dibujo se ajustan el tamaño y el desplazamiento del cuerpo para que la caja quede igual. Alternativas descartadas: limitar la posición en cada pared (tapa el síntoma), subir el margen de corrección de Phaser (afecta a todo el juego) y engrosar las paredes (una vez dentro, Rufo sigue sin chocar).
2. **Hueco de 4,5 baldosas (378 px)** y tramos firmes de 3,25: mismo largo total. Un tope invisible se descartó porque el niño chocaría con algo que no ve.
3. **Un test compara el hueco con el salto más apurado**, desde el suelo y desde un bloque, para que un cambio de física no vuelva a abrir el atajo.

## Risks / Trade-offs

- [Los tramos del puente ya no miden lo mismo] → La tabla que falta es más ancha, y los carteles siguen centrados en su tramo.
