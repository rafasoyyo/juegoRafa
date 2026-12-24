# Design

## Context

`retos-sin-atajos` fijó cómo debe ser una pared y un hueco para que no se salten (4,5 baldosas y cuerpo de tamaño fijo). Esa regla tiene que valer para los 36 retos nuevos.

## Goals / Non-Goals

**Goals:** que un reto nuevo sea un generador puro, un dibujo y dos pistas.

**Non-Goals:** pasar los retos de los mundos 1 a 3 a las piezas: funcionan y están publicados.

## Decisions

### La pieza manda en la física

Pone el cuerpo que corta el paso, los bloques, la demostración de Lalo, la cuenta de fallos y el paso libre. El reto da su medida (`size`), su plan y una función `look` que dibuja la muestra y devuelve `rule` (cómo se acierta), `option`, `progress`, `hint1`, `hint2` y `onCorrect`.

Las pistas y la celebración devuelven cuánto duran, en vez de avisar al terminar: un dibujo que se olvide de avisar no puede dejar el paso cerrado.

### Medidas comunes

En las cuatro, el `x` del reto es el borde izquierdo de lo que corta el paso. Los bloques van cada 1,5 baldosas hacia la izquierda y la muestra, tras ellos. La medida es un solo objeto que va a la zona (`data.ts` del mundo) y a la mecánica (`views.ts`).

Cada pieza sabe si corta el paso con un salto dado (`holds`). `validateLevel` lo comprueba con el salto del nivel, así que un mundo con gravedad baja no puede dejar un hueco que se salte.

### Tres modos

`uno`: un golpe responde. `orden`: los golpes forman una secuencia y se comprueba al completarla. `suma`: cada golpe añade una cantidad; pasarse cuenta como fallo y vuelve a cero. Con golpes contados (`maxHits`), gastarlos sin llegar también falla. En `orden`, repetir un bloque sin querer no cuenta si la secuencia no repite ninguno.

### Piedras

Buenas y malas, en orden o no, a una o dos alturas. `stoneErrors` comprueba en las pruebas de cada reto que siempre hay un camino que se puede saltar.

Con dos alturas, las de abajo van seguidas: se sigue andando y se sube saltando. Con huecos abajo, un salto normal acabaría siempre arriba. Entre las de arriba hay al menos 1,25 baldosas; con menos, Rufo pasa andando de una a otra y no puede bajar.

### Ejemplo

`pieces/example/` tiene un reto mínimo por pieza y por modo. En desarrollo, `__piezas()` en la consola del navegador juega un nivel con los siete, y `__piezas(true)`, con la demostración de Lalo. No entra en el juego publicado.

### El primer usuario

El tronco de la prehistoria (`reto-tronco`) se pasa a `hueco` en el mundo 4 y sirve de ejemplo.

## Risks / Trade-offs

- [Todos los retos se parecen] → La pieza no dibuja nada: la muestra, las opciones y las respuestas son de cada mundo.
- [A dos alturas, elegir con el salto puede costar a los pequeños] → Lo prueba con niños el mundo 11, el único que lo usa.
- [Falta algo en una pieza a mitad de un mundo] → Se amplía en una PR pequeña contra `dev` y los mundos la traen.
