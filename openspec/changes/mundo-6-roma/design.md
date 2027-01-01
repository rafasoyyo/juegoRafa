# Design

## Context

Rumbo en `docs/MUNDO-6.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | La legión en filas | `legion-rows` | `pared` | elegir uno |
| B | Los arcos del acueducto | `arch-stones` | `hueco` | elegir uno |
| C | El carro del mercado | `market-cart` | `transporte` | elegir uno |
| D | Las losas de la calzada | `road-slabs` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`caminos` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. El recuento de galletas de la fase cambia: las parejas cuentan una vez, y se prueba con los dos caminos.

### Enemigos con movimientos del catálogo

- `harbor-rat`: movimiento «patrulla». Corretea de un lado a otro con el rabo en alto; es baja y se salta.
- `magpie`: movimiento «fila en ondas». Vuela sola, sube y baja; se pasa por debajo cuando sube.
- `goose`: movimiento «patrulla». Pasea de lado a lado y grazna al darse la vuelta.
- `amphora`: movimiento «rueda». Rueda por un tramo corto; antes se balancea.
- `boar`: movimiento «patrulla con parada». Trota y cada poco se para a escarbar: entonces se salta.
- `guard-dog`: movimiento «rueda». Vigila sentado, se agacha y gruñe para avisar, y corre hasta el otro extremo: entonces se salta.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 11], `spikesPerLevel` es [0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 6] y `narrowSpikesUntil`, 6. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-6.md`.

### Nombres reservados

Ambientes: `puerto-romano`, `calzada`, `mercado-romano`, `olivares`, `campamento`, `alfareria`, `puente-romano`, `acueducto-obras`, `colina-pinos`, `termas`, `foro`, `plaza-fuente`. Pruebas: `equal-rows`, `count-pairs`, `fives`, `same-boxes`, `tens-ones`, `how-many-groups`, `arch-pattern`, `mosaic-count`, `leftover`, `roman-signs`, `water-jars` y `roman-review`. Meta: `aqueduct`. Texturas, SVG y efectos llevan el prefijo `roma-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `egipto` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

### Sumar, restar y leer van dentro de cada prueba

La tercera pregunta la crea el mismo generador de la prueba, según la franja; no hay tipos nuevos en el registro. Así el repaso puede usarlas y cada operación habla de lo que se acaba de contar. *Alternativa descartada:* una prueba suelta de cálculo o de lectura, que quitaría un nivel a lo que enseña el mundo.

### El poder es el carro y no cambia el salto

`drive` corre a 1,25 y pone losas sobre los fosos al acercarse Rufo. Como no da más salto, no sirve para pasar un reto; aun así se pliega cerca de ellos, igual que los otros. Las losas son un cuerpo que se enciende y se apaga, hecho al crear el nivel, y no se quitan con Rufo encima. *Alternativas descartadas:* planear o volar, que ya son de Arcoíris, Egipto y el mundo 9.

### La escalera de los dos caminos son escalones y plataformas normales

`caminos` solo añade las parejas de bloques y las reglas que lo validan; la física es la de siempre. El acueducto va a 2,85 baldosas: por debajo cabe un bloque con sitio para saltar y por encima, otro sin llegar al marcador.

### La barca es otro tipo de reto

`market-boat` comparte vista y generador con `market-cart`; solo cambia el vehículo. La barca sube y baja sin inclinarse.

### Lo que vuela se asienta antes de cambiar de dueño

Al acertar, la fruta y los soldados pasan al carro o a la puerta. Con fotogramas lentos el vuelo podía seguir y sacarlos de la pantalla: `BlockTrial.settle` los deja en su sitio antes.

## Risks / Trade-offs

- [Dos caminos a la vez] → El recuento de galletas de la fase cambia: las parejas cuentan una vez, y se prueba con los dos caminos.
- [La regla general de `flag-quiz` pide que todo se entienda sin leer] → La regla común para los mundos 4 en adelante va en su propio cambio contra `dev`; tiene que estar fusionada antes de programar las palabras.
- [Hay niños de 7 años que aún no leen] → Es una pregunta de tres, con respuestas dibujadas y una pista que enseña el dibujo de la palabra.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 6 años cuenta los grupos de un vistazo o vuelve a contar de uno en uno?
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
