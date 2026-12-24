# Design

## Context

`WorldDef.finale` solo admite `rain` o `hatch`, las metas `rainbow` y `egg` se dibujan con código propio en el mapa, y `access.ts` deja cerrado un mundo si el anterior no está registrado.

## Goals / Non-Goals

**Goals:** que un mundo nuevo ponga su botón, su meta y su final sin abrir `MapScene`.

**Non-Goals:** cambiar los mapas, las metas o los finales de los mundos 1 a 3.

## Decisions

### Selector deslizable

Si caben todos los botones, el panel centrado de siempre. Si no, una fila de lado a lado de la pantalla con arrastre y freno, con 8 px de margen para no confundir arrastrar con tocar. Se para siempre con un botón partido por el borde de la pantalla, que hace de recorte: no hace falta una máscara (`map/selector-layout.ts`). *Descartado:* páginas con flechas (otro control que aprender) y botones más pequeños (menos de 96 px).

### Meta como pieza con contrato

`GoalDrawer` dibuja la meta con las piezas ya ganadas y devuelve un `MapGoal`: `point(n)` para llevar la cámara y `reveal(n)`, que anima la pieza y dice cuánto dura. El arcoíris y el huevo son las dos primeras (`map/goals.ts`); un mundo da de alta la suya en `GOAL_KINDS` y `GOALS` de su carpeta.

### Final por pasos

`FinaleDef` monta el decorado en la viñeta y devuelve una lista de pasos con duración. Los que llevan `next: true` presentan el mundo siguiente y se omiten si en esta versión no hay un mundo que se abra tras este. No dicen cuál es: así las altas de un mundo no nombran a otro. Un toque acaba el final. Se dan de alta en `FINALE_KINDS` y `FINALES`.

### Puerta sin mundo anterior

Solo con `npm run dev` y en las previews: si `gate.after.world` no está en el registro, el mundo está abierto. En el juego publicado sigue cerrado, y una prueba lo comprueba.

Un mundo con `devOnly` se abre siempre en desarrollo y en las previews. Una preview empieza sin partidas guardadas, y con el candado habría que jugar los mundos anteriores para probarlo. `gate.after` se queda en su definición y vale en cuanto se quita `devOnly`.

## Risks / Trade-offs

- [Arrastrar el selector mueve el mapa] → El gesto que empieza en el selector no llega al mapa. Si el gesto se convierte en arrastre, tampoco abre ningún mundo.
- [El niño no descubre que hay más mundos] → Medio botón asoma y, la primera vez, la fila se mueve un poco sola.
