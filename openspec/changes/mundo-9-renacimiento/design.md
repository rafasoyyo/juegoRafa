# Design

## Context

Rumbo en `docs/MUNDO-9.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | El taller de pintura | `paint-studio` | `pared` | elegir uno |
| B | El puente del espejo | `mirror-bridge` | `hueco` | elegir uno |
| C | La máquina voladora | `flying-machine` | `transporte` | elegir uno |
| D | Los lienzos | `canvases` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`alas` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. Un niño de 3 o 4 años puede no mantener el botón: en su franja los huecos del tramo llevan debajo un toldo que lo devuelve arriba. Los bocetos (`bocetos`) y el principio (`pintor`) son otras dos novedades, que solo se ven.

Desde el final del tramo hasta la zona de un reto quedan al menos 8 baldosas: ni con la fresa se llega planeando.

### El poder cambia a los rivales, no a Rufo

`paint` no toca el salto ni la velocidad, así que no hay que plegarlo cerca de los retos ni estudiar atajos. `Portraits` guarda qué rivales son ya un cuadro; la escena no los mueve ni comprueba sus golpes. *Alternativa descartada:* un poder de volar o planear, que repetiría las alas.

### Enemigos con movimientos del catálogo

- `lizard`: movimiento «patrulla». Corre pegada al suelo de un lado a otro; se salta.
- `air-screw`: movimiento «fila en ondas». Un juguete de tela y madera que sube y baja girando; se pasa por debajo cuando sube.
- `pigeon`: movimiento «fila en ondas». Vuelan en fila de dos o tres; se pasa por debajo cuando suben.
- `paint-pot`: movimiento «asoma». Salpica hacia arriba siempre en el mismo sitio; antes burbujea.
- `clock-lion`: movimiento «patrulla con parada». Camina con pasos de cuerda y cada poco se para a darse cuerda: entonces se salta.
- `roof-cat`: movimiento «rueda». Se agacha y mueve la cola para avisar, y corre hasta el otro extremo: entonces se salta.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 12], `spikesPerLevel` es [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 5, 6] y `narrowSpikesUntil`, 4: en el 5, el único foso ancho es el del tramo con alas. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-9.md`.

### Cuentas y lectura, dentro de cada prueba

No hay tipos nuevos: cada generador decide si su tercera pregunta es de cuentas o de lectura, según la tabla «Calcular y leer» de `docs/MUNDO-9.md`. Lo común (números, límites y respuestas falsas creíbles) sale de las piezas que ya usan los otros mundos (`sums`, `words` y `skills`); cada texto lleva el dibujo que lo acompaña en la pista. *Alternativa descartada:* un tipo de prueba solo de cuentas, que rompería «un nivel, una prueba» y separaría la cuenta de lo que enseña el mundo. La regla general para todos los mundos está en las specs comunes; aquí solo se aplica.

### La trama de una mezcla se calcula

El color es un dato con sus componentes y la trama se dibuja a partir de ellos: puntos, rayas, rombos o dos a la vez. Así ningún color nuevo necesita su propia trama a mano.

### Nombres reservados

Ambientes: `colinas-cipreses`, `camino-carros`, `puerta-ciudad`, `mercado-colores`, `talleres`, `canal`, `puente-casas`, `jardin-setos`, `plaza-estatuas`, `tejados`, `andamios`, `cupula`. Pruebas: `mix-colors`, `light-dark`, `art-mirror`, `near-far`, `top-view`, `shadow-artist`, `half-face`, `pattern-tiles`, `blueprint`, `who-sees`, `spot-difference` y `workshop-review`. Meta: `renacimiento-notebook`. Final: `renacimiento-gears`. Novedades: `alas`, `bocetos` y `pintor`. Texturas, SVG y efectos llevan el prefijo `renacimiento-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `caballeros` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Planear con alas de tela] → Un niño de 3 o 4 años puede no mantener el botón: en su franja los huecos del tramo llevan debajo un toldo que lo devuelve arriba.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 6 años sabe qué color falta o prueba los tres botes?
- [Un niño de 7 años que aún no lee] → La pista enseña el dibujo de la frase, y solo una pregunta de tres pide leer.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
