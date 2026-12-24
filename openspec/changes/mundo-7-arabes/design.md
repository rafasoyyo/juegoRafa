# Design

## Context

Rumbo en `docs/MUNDO-7.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | La balanza del zoco | `souk-scale` | `hueco` | elegir uno |
| B | La puerta de las monedas | `coin-gate` | `pared` | golpes que suman |
| C | La caravana | `caravan` | `transporte` | elegir uno |
| D | Los azulejos de la fuente | `fountain-tiles` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`surtidores` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. El chorro mueve al zorro con velocidad y no con posición, para que no atraviese plataformas.

### Enemigos con movimientos del catálogo

- `scorpion`: movimiento «patrulla». Camina un tramo corto con la cola en alto.
- `brazier`: movimiento «asoma». Suelta chispas hacia arriba siempre en el mismo sitio; antes se pone más rojo.
- `falcon`: movimiento «picado». Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir.

### Cuentas y lectura, solo en la tercera pregunta

Rafael decidió el 24 de diciembre de 2026 que desde el mundo 4 las pruebas de la bandera pueden incluir sumas, restas y pruebas para niños que empiezan a leer. Aquí es la tercera pregunta de cuatro niveles (3 y 7, leer; 4 y 5, cuentas), dentro del mismo tipo de prueba, y la pista enseña el dibujo. *Alternativa descartada:* pruebas enteras de leer, que quitarían del mundo las de sumar, restar o equilibrar. La regla común de no exigir lectura se ajusta en las specs comunes, en un cambio aparte.

### La caravana del castillo es de madera

El reto C del castillo usa la misma lógica y la misma pieza; solo cambia el dibujo del camello.

### Nombres reservados

Ambientes: `dunas`, `oasis`, `camino-caravanas`, `murallas-rojas`, `zoco`, `callejas-noche`, `huerta-norias`, `patio-naranjos`, `taller-azulejos`, `jardin-surtidores`, `observatorio-estrellas`, `patio-cupula`. Pruebas: `one-more`, `scale-equal`, `pay-exact`, `camels-left`, `join-baskets`, `hidden-dates`, `missing-tile`, `chess-path`, `double-lamp`, `market-story`, `make-number` y `garden-review`. Meta: `tile-star`. Texturas, SVG y efectos llevan el prefijo `arabes-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `roma` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Surtidores que elevan] → El chorro mueve al zorro con velocidad y no con posición, para que no atraviese plataformas.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años ve que la balanza se iguala o solo prueba pesas?
- [Un niño de 5 años aún no lee] → Solo una pregunta de tres, y la pista enseña el dibujo de cada palabra.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
