# Design

## Context

Los mundos están desacoplados por registros y cada uno se describe en su `WorldDef`. Los retos con pared o hueco no se pueden saltar sin resolverlos, y un poder que planea o vuela podría romperlo. Las galletas ya se gastan en la tienda.

## Goals / Non-Goals

**Goals:** cuatro funciones que se entienden sin leer, que no castigan y que un mundo nuevo amplía solo con datos.

**Non-Goals:** cambiar los recorridos de los niveles, las estrellas o la fresa.

## Decisions

### Amigos: uno por nivel y tres matas

`WorldDef.friends` lleva un amigo por nivel, en orden. Cada nivel tiene tres matas, una en cada tercio del recorrido, y el amigo está en una al azar. Los sitios los calcula `friends/hideouts.ts` con el propio recorrido (prefiere plataformas y escalones, lejos de retos, fosos y bloques), así que no hay que editar los 60 niveles y uno nuevo los tiene sin hacer nada. Una prueba comprueba los sitios de todos los niveles.

El amigo se guarda al encontrarlo, no al llegar a la bandera: el niño ya lo ha conseguido. No da galletas ni cuenta para las estrellas.

*Alternativa descartada:* un campo `friend` en cada JSON. Da control, pero toca 60 archivos y obliga a cada mundo.

### Poder: un segundo bloque, aparte de la fresa

Otro bloque «?» del nivel, distinto del de la fresa, suelta el objeto del poder. Los efectos son un registro común (`glide`, `bubble`, `stomp`, `calm`, `fly`) y cada mundo elige uno con su dibujo. Un mundo que quiera otro efecto añade una entrada. Dura 12 segundos.

**Retos protegidos:** a menos de 6 baldosas de la entrada de un reto (y hasta media baldosa después de él), los poderes que cambian el salto se pliegan y su tiempo se para; al salir, vuelven. Así un poder nunca sirve para saltarse un reto y el niño no lo pierde por pararse a pensar. Seis baldosas bastan, también con la fuerza de la fresa: cayendo desde lo más alto que se llega, Rufo toca suelo antes de poder saltárselo. Lo comprueba una prueba.

El bloque se elige entre los que tienen delante sitio para usar el poder.

El escarabajo sí deja llegar a las plataformas altas del mundo 5 sin empujar el sillar: no es un reto educativo y es un buen premio.

### Toques: una lista de cosas que responden

`addScenery` devuelve sus imágenes y `ui/touchables.ts` mira cuál hay bajo el dedo solo al tocar. Qué suelta cada textura está en `levels/touch-drops.ts`; el dibujo de un mundo lo dice en su alta (`drop` en su `SvgAsset`). Sin dato, se mueve y suelta hojitas del color del paisaje. Los toques en las zonas de los mandos no cuentan: el niño está jugando.

### Madriguera: huecos fijos

Seis huecos (pared, alfombra, cama, lámpara, planta y juguete), cada uno con tres o cuatro muebles. Se usa como la tienda, que el niño ya conoce: tocar algo que no se tiene lo enseña puesto, y se compra con el botón de la galleta. Colocar muebles arrastrando se descartó: con 4 años es difícil y deja muebles perdidos.

### Dibujos

Propios. Los amigos salen de `scripts/make-friends.mjs`, que compone cada animal con piezas comunes y deja un SVG por amigo. Un mundo puede dibujar los suyos a mano. Desde el mundo 4, sin sonrisas ni coloretes, como pide `docs/PLAN-MUNDOS.md`.

## Risks / Trade-offs

- [Las galletas se reparten entre la tienda y la madriguera] → Precios parecidos a los de la tienda; se ajustan al ver jugar a los niños.
- [Buscar la mata distrae de la bandera] → Están en el camino y nunca obligan a volver atrás; un nivel sin su amigo se termina igual.
- [Choque con la mejora de la fresa, en otra rama] → El poder del mundo va en archivos propios y se aplica sobre el salto que haya en cada momento. Las dos se han juntado y probado a la vez.
