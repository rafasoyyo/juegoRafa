# Design

## Context

`retos-sin-atajos` fijó cómo debe ser una pared y un hueco para que no se salten (4,5 baldosas y cuerpo de tamaño fijo). Esa regla tiene que valer para los 36 retos nuevos.

## Goals / Non-Goals

**Goals:** que un reto nuevo sea un generador puro, un dibujo y dos pistas.

**Non-Goals:** pasar los retos de los mundos 1 a 3 a las piezas: funcionan y están publicados.

## Decisions

### La pieza manda en la física

Pone el cuerpo que corta el paso, los bloques, la demostración de Lalo, la cuenta de fallos y el paso libre. El reto recibe `sample`, `options`, `onCorrect`, `hint1`, `hint2` y `solve`.

### Tres modos

`uno`: un golpe responde. `orden`: los golpes forman una secuencia y se comprueba al completarla. `suma`: cada golpe añade una cantidad; pasarse cuenta como fallo y vuelve a cero.

### Piedras

Buenas y malas, en orden o no, a una o dos alturas. Una prueba comprueba que siempre hay un camino que se puede saltar con el salto del nivel.

### El primer usuario

El tronco de la prehistoria (`reto-tronco`) se pasa a `hueco` en el mundo 4 y sirve de ejemplo.

## Risks / Trade-offs

- [Todos los retos se parecen] → La pieza no dibuja nada: la muestra, las opciones y las respuestas son de cada mundo.
- [Falta algo en una pieza a mitad de un mundo] → Se amplía en una PR pequeña contra `dev` y los mundos la traen.
