# Design

## Context

`WorldDef.finale` solo admite `rain` o `hatch`, las metas `rainbow` y `egg` se dibujan con código propio en el mapa, y `access.ts` deja cerrado un mundo si el anterior no está registrado.

## Goals / Non-Goals

**Goals:** que un mundo nuevo ponga su botón, su meta y su final sin abrir `MapScene`.

**Non-Goals:** cambiar los mapas, las metas o los finales de los mundos 1 a 3.

## Decisions

### Selector deslizable

Una fila con arrastre y freno, con 8 px de margen para no confundir arrastrar con tocar. *Descartado:* páginas con flechas (otro control que aprender) y botones más pequeños (menos de 96 px).

### Meta como pieza con contrato

`MapGoal`: `draw(estado de 12)`, `point(n)` para llevar la cámara y `reveal(n)` para la animación. El arcoíris y el huevo pasan a ser las dos primeras.

### Final por pasos

`Finale`: una lista de pasos con duración; el último puede llevar `opens: mundo` y se omite si ese mundo no se puede abrir. Un toque acaba el final.

### Puerta sin mundo anterior

Solo en desarrollo: si `gate.after.world` no está en el registro, el mundo está abierto. En el juego publicado sigue cerrado, y una prueba lo comprueba.

## Risks / Trade-offs

- [Arrastrar el selector mueve el mapa] → El gesto que empieza en el selector no llega al mapa.
- [El niño no descubre que hay más mundos] → Medio botón asoma y, la primera vez, la fila se mueve un poco sola.
