# Design

## Context

Rumbo en `docs/MUNDO-12.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | Enséñale al robot | `teach-robot` | `pared` | elegir uno |
| B | ¿Dónde se ha equivocado? | `fix-robot` | `hueco` | elegir uno |
| C | ¿Qué dirá el robot? | `predict-robot` | `transporte` | elegir uno |
| D | La regla secreta | `secret-rule` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`companero` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. El retardo puede confundir a los de 3 y 4 años: en su franja el botón es más ancho y se ilumina cuando toca saltar.

### Enemigos con movimientos del catálogo

- `spark`: movimiento «asoma». Saltan hacia arriba siempre en el mismo sitio; antes el cable parpadea.
- `lost-drone`: movimiento «gira». Da vueltas en círculo alrededor de un punto fijo.
- `vacuum-bot`: movimiento «patrulla». Va de un lado a otro, despacio, y se da la vuelta con un pitido.

### Nombres reservados

Ambientes: `recuerdo-arcoiris`, `recuerdo-rio`, `recuerdo-volcan`, `recuerdo-hoguera`, `recuerdo-nilo`, `recuerdo-arcos`, `recuerdo-azulejos`, `recuerdo-castillo`, `recuerdo-talleres`, `recuerdo-reloj`, `recuerdo-estrellas`, `sala-observatorio`. Pruebas: `goes-with`, `odd-example`, `robot-guess`, `fix-label`, `find-rule`, `more-examples`, `sure-unsure`, `robot-steps`, `sort-boxes`, `real-or-picture`, `kind-choice` y `robot-review`. Meta: `robot-memories`. Texturas, SVG y efectos llevan el prefijo `ia-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `universo` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [El robot que imita] → El retardo puede confundir a los de 3 y 4 años: en su franja el botón es más ancho y se ilumina cuando toca saltar.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años dice qué tienen en común los ejemplos o elige la tarjeta que más le gusta?
- [Se programa a la vez que otros mundos] → Solo se tocan los archivos de altas propios; lo que falte en una pieza común se pide en un cambio contra `dev`.
