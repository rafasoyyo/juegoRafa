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

- `jerboa`: movimiento «patrulla con parada». Va a saltitos y cada poco se para a mirar alrededor: entonces se salta.
- `locust`: movimiento «fila en ondas». Vuela sola, sube y baja; se pasa por debajo cuando sube.
- `scorpion`: movimiento «patrulla». Camina un tramo corto con la cola en alto.
- `brazier`: movimiento «asoma». Suelta chispas hacia arriba siempre en el mismo sitio; antes se pone más rojo.
- `falcon`: movimiento «picado». Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir.
- `water-peacock`: movimiento «rueda». Es una máquina de latón. Abre la cola en abanico para avisar y corre hasta el otro extremo: entonces se salta.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 4, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11], `spikesPerLevel` es [0, 0, 0, 2, 3, 3, 3, 4, 4, 5, 5, 6] y `narrowSpikesUntil`, 6. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-7.md`.

### Cuentas y lectura, solo en la tercera pregunta

Rafael decidió el 24 de diciembre de 2026 que desde el mundo 4 las pruebas de la bandera pueden incluir sumas, restas y pruebas para niños que empiezan a leer. Aquí es la tercera pregunta de cuatro niveles (3 y 7, leer; 4 y 5, cuentas), dentro del mismo tipo de prueba, y la pista enseña el dibujo. *Alternativa descartada:* pruebas enteras de leer, que quitarían del mundo las de sumar, restar o equilibrar. La regla común de no exigir lectura se ajusta en las specs comunes, en un cambio aparte.

### La caravana del castillo es de madera

El reto C del castillo usa la misma lógica y la misma pieza; solo cambia el dibujo del camello.

### Nombres reservados

Ambientes: `dunas`, `oasis`, `camino-caravanas`, `murallas-rojas`, `zoco`, `callejas-noche`, `huerta-norias`, `patio-naranjos`, `taller-azulejos`, `jardin-surtidores`, `observatorio-estrellas`, `patio-cupula`. Pruebas: `one-more`, `scale-equal`, `pay-exact`, `camels-left`, `join-baskets`, `hidden-dates`, `missing-tile`, `chess-path`, `double-lamp`, `market-story`, `make-number` y `garden-review`. Meta: `arabes-star` (el registro pide el prefijo del mundo) y final, `arabes-dome`. Texturas, SVG y efectos llevan el prefijo `arabes-`. Nadie más usa estos nombres.

### Que no se repita (2 de enero de 2027)

Rafael pidió que el mundo resulte divertido y no repetitivo, también frente a los seis anteriores. Lo que se cambió sobre el diseño, sin tocar lo aprobado:

- **Cuerdas que suenan** (`melodia`): adornos colgados con una nota cada uno, y una melodía distinta en cada cuerda. Son un juguete: ni premio ni castigo.
- **Surtidores de cuatro formas**: uno con plataforma, dos a los lados de un balcón, una escalera de agua y una ola.
- **Retos que no se ven iguales**: el puesto vende algo distinto en cada puerta, la caravana repite su función hasta que se acierta, con 7-8 años la manada se esconde en la jaima, y cada azulejo bueno deja encendido su chorro.
- **Pruebas que se mueven o se tocan**: cuatro cuentan un cuento animado y dos se responden en la propia escena.

*Alternativa descartada:* un quinto reto. Pide otra regla que aprender y ya hay cuatro.

### El azulejo mágico

Es el salto en el aire de la pompa con otra idea: deja un suelo de verdad, en el que se puede aterrizar, y permite hacer escaleras. Son tres zonas estáticas que se reutilizan, sin crear objetos. Se pliega junto a los retos, como los demás poderes. *Alternativa descartada:* una alfombra voladora, que es un tópico y vuela como el escarabajo.

### La cámara se adelanta en la balanza

A 844×390, el botón de saltar tapa un plato desde los primeros bloques. En las pistas y al acertar, la cámara se corre 280 px y vuelve.

### El mundo anterior no hace falta para programar

Mientras `roma` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Surtidores que elevan] → El chorro mueve al zorro con velocidad y no con posición, para que no atraviese plataformas.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años ve que la balanza se iguala o solo prueba pesas?
- [Un niño de 5 años aún no lee] → Solo una pregunta de tres, y la pista enseña el dibujo de cada palabra.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
