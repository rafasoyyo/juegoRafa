# Design

## Context

Motivo y alcance en `proposal.md`; el rumbo aprobado, en `docs/MUNDO-4.md`. El motor ya da lo que hace falta: la escalera de fallos (`ladder.ts`), los bloques y Lalo (`ChallengeView`), los huecos que se cierran (`closeHole`) y los registros de retos y de mundos.

Restricción principal: desde `retos-sin-atajos`, un hueco debe medir al menos 4,5 baldosas para que no se salte. El puente resuelve eso con un hueco siempre igual, pero aquí el ancho es justo lo que el niño compara.

## Goals / Non-Goals

**Goals:** que el ancho del cartel, el del barranco y el del tronco sean la misma medida, y tener un nivel jugable para la prueba con niños.

**Non-Goals:** una medida continua o en unidades reales, y el aspecto definitivo del mundo.

## Decisions

### Todo se mide en manos de 1,5 baldosas

Una mano son 1,5 baldosas (126 px). El barranco mide 3 o 4 manos, es decir, 4,5 o 6 baldosas: el mínimo que no se salta y uno mayor que cabe en pantalla junto a los bloques. Los troncos miden de 1 a 5 manos. Con números enteros, la mano de ocre de la segunda pista siempre mide exacto.

*Alternativas:* un hueco fijo de 4,5 con un cartel que cambia (el cartel mentiría y la respuesta sería siempre el mismo tronco), o anchos continuos (la pista de los palmos no cuadraría).

### Troncos de cada franja

`trunkChallenge(band, rng, width)` devuelve el ancho, los largos de los bloques, el índice correcto y, para los mayores, el desplazamiento de cada tronco.

| Franja | Bloques | Largos |
|---|---|---|
| 3-4 años | 2 | el justo y otro con proporción de 1,6 o más: 3 con 1 o 5; 4 con 1 o 2 |
| 5-6 años | 3 | el justo y otros dos distintos, de 2 a 5 manos |
| 7-8 años | 3 | igual que 5-6, sin alinear, con marcas por mano y el cartel en manos a otra escala |

En la franja de 3-4 el justo es a veces el largo y a veces el corto, para que «el más largo» no sea una regla que acierte siempre. El planificador alterna 3 y 4 manos dentro del nivel, empezando por una al azar.

### Dibujo dentro del bloque

Como en el boceto, el tronco va dentro del bloque de piedra: 15 px por mano, así que el de 5 ocupa 75 de los 84 px. La diferencia menor entre dos troncos es de 15 px, unos 8 px en un móvil de 844×390. El cartel usa la misma escala para los pequeños y los medianos.

### Geometría propia, con el hueco del puente

El `x` del reto es el borde izquierdo del barranco. El cartel va a 6 baldosas antes y los bloques, a 4,5, 3 y 1,5 (con dos bloques, a 3 y 1,5). La zona va de `x - 7,5` a `x + 7`, con sitio para el barranco de 4 manos, porque la validación no conoce la edad ni el azar. Se usa `holes` con el ancho del plan y `closeHole` al encajar. No hacen falta los cinco tramos del puente.

Caer rebota sin coste, como en el agua del puente. El fondo es nieve blanda y no puntas de hielo, para que no se confunda con las grietas que sí cuestan una galleta.

### Medir con la mano

Una sola función mueve la mano de ocre sobre un tramo y deja una huella por palmo. La usan la demostración (solo el barranco) y la segunda pista (el barranco y después los troncos). Las huellas salen de una reserva fija de imágenes, creada con el reto y del tamaño del caso mayor.

### Borrador del mundo

`prehistoria` lleva solo el nivel 1, con ambiente `nieve` ya existente, la prueba `order` («De pequeño a grande»), el erizo y la abeja, y un mapa mínimo. Su puerta es `{ devOnly: true, after: { world: 'isla', level: 12 } }`, sin `openAge`. Así el paso 10 abre el mundo quitando solo `devOnly`. No se crea un ambiente provisional: los 12 definitivos llegan en ese paso.

## Risks / Trade-offs

- [Un niño de 4 años prueba al azar, porque solo hay dos bloques] → Es lo que mira la prueba con niños (★). Un fallo enseña si el tronco era corto o largo.
- [Solo dos anchos: se puede aprender de memoria] → Alternan en el nivel y los otros troncos cambian. Si la prueba lo confirma, se estudia un tercer ancho de 5 manos.
- [Contar 5 marcas en un tronco pequeño en el móvil] → Se comprueba a 844×390. Si no se distinguen, las marcas alternan dos tonos.
- [En pantallas 4:3 se ven menos baldosas a lo ancho] → El cartel se ve al llegar, y los bloques y el barranco a la vez; se comprueba a 1024×768.
- [`devOnly` no se abre en la preview de la rama] → La prueba con niños se hace con `npm run dev` por la wifi, como dice AGENTS.md.
