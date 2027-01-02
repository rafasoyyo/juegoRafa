# Mundo 7: La estrella de azulejos

Diseño aprobado por Rafael el 24 de diciembre de 2026, con su [boceto](https://claude.ai/artifact/6sm5WurfnYH1gPRsYbc1tH). Desarrolla el mundo 7 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-7-arabes/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 7. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

El agua de Roma lleva a Rufo a un jardín andalusí. A la cúpula de la casa de los sabios le falta su **estrella de azulejos**, y las piezas están repartidas entre el zoco, las caravanas y los patios. Aquí el niño aprende a **sumar, restar y equilibrar** como cosas que pasan: suben y bajan camellos, se paga justo y lo que pesa igual vale igual.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **surtidores que elevan**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** La acequia llega a un jardín de naranjos. La sabia enseña a Rufo la cúpula, con el hueco de una estrella de doce puntas.

**Meta en el mapa.** Estrella de azulejos de 12 puntas: cada nivel terminado coloca una punta de la estrella, en el sentido del reloj.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Se coloca la última punta y la luz atraviesa la cúpula de colores.
2. La sabia regala a Rufo un tablero de ajedrez.
3. El sol baja, y la sombra del caballo de ajedrez crece en la pared hasta dibujar un castillo. Así se abre el mundo 8, los caballeros.

Si el mundo 8 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino va del desierto a la casa de los sabios: dunas, oasis, camino de caravanas, murallas, zoco, callejas de noche, huerta con norias, patio de los naranjos, taller de azulejos, jardín de los surtidores, observatorio y patio de la cúpula; después, la casa de los sabios, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: estrella de azulejos de 12 puntas. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 de Roma, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.
- **Pruebas de la bandera desde el mundo 4**: pueden incluir sumas, restas y pruebas para niños que empiezan a leer.

Aprobadas con el boceto:

- **Nombre**: «La estrella de azulejos».
- **Se cuenta lo que esta cultura aportó**: jardines, geometría, estrellas, números y ajedrez. Sin genios, alfombras voladoras ni palacios de cuento.
- **Sumar y restar se ven**: siempre hay cosas que llegan o se van. Con 3-4 años no hay signos. Con 5-6 años, + y − solo salen en la tercera pregunta de los niveles 4 y 5, junto al dibujo. Con 7-8 años salen además en «El cuento del zoco».
- **La caravana del castillo es de madera, con ruedas**, porque en una biblioteca no caben camellos. El reto es el mismo.
- **Monedas inventadas** de 1, 2 y 5, con tantos puntos como valen.

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (2 de enero de 2027), para que no resulte repetitivo; Rafael puede cambiarlas:

- **Cuerdas que suenan** en todos los niveles: campanas, faroles o azulejos colgados que tocan una nota de laúd al rozarlos. Cada cuerda tiene su melodía.
- **Surtidores de varias formas**: solo (5), a los dos lados de un balcón (6), en escalera (8) y en ola (10).
- **Poder del mundo: el azulejo mágico** (`tiles`). Cada salto en el aire deja un azulejo bajo los pies, hasta tres. Cerca de un reto se pliega, como los demás.
- **Doce amigos**, uno por nivel: fénec, avestruz, órix, caracal, macaco, murciélago, abejaruco, ruiseñor, puercoespín, camaleón, guepardo y canario.
- **Pruebas que se mueven o se tocan**: en los niveles 1, 4, 5 y 10 se ve llegar o irse lo que cambia; en el 7 (3-4 años) y el 8 (desde los 5) se responde tocando la pared o el tablero.
- **«¿Cuántos hay debajo?» con 3-4 años** usa 2 o 3 dátiles, no siempre 3, para que las tres preguntas sean distintas.
- **Más palabras para leer**: también FAROL, HORNO, CAMELLO y CABALLO.
- **Hasta 165 s con calma** desde el nivel 9, el primero con los azulejos de la fuente.

## Dirección de arte

- **Paleta y luz**: azul cobalto, verde, blanco y barro cocido, con sombras de celosía.
- **Azulejos**: tramas geométricas propias, hechas con giros de una pieza; sin letras ni caligrafía.
- **Personajes**: la sabia, con astrolabio y manto azul, los mercaderes del zoco y el guía de la caravana, con ropas de la época y proporciones reales.
- **Sonido**: agua, laúd, cascabeles de camello y monedas.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: surtidores que elevan

- Un chorro de agua sube despacio, lleva a Rufo hasta 3 baldosas de alto y lo sostiene arriba un momento antes de bajar.
- Sube y baja con un ritmo fijo, con un borboteo que avisa. Al bajar deja a Rufo en el suelo con suavidad.
- Sirve para llegar a plataformas altas con galletas. Quien no lo use llega igual a la bandera.
- Es un dato del recorrido: una lista `surtidores` con su posición y su altura.
- **Riesgo**: el chorro mueve al zorro con velocidad y no con posición, para que no atraviese plataformas.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. La balanza del zoco

Una balanza gigante cuyo brazo hace de pasarela sobre una acequia ancha; en un plato hay un peso y en el otro falta algo; los bloques llevan pesas. Usa la pieza del hueco (`hueco`). Tipo en los datos: `souk-scale`.

- 3-4 años: elegir entre dos pesas la que es igual a la del otro plato.
- 5-6 años: elegir entre tres la pesa que falta para llegar al otro plato, hasta 10.
- 7-8 años: elegir entre tres cifras lo que falta para llegar al otro plato, hasta 20.

| Momento | Qué pasa |
|---|---|
| Acierta | Los platos se igualan, el brazo queda plano y sirve de puente. |
| 1.er fallo | El brazo se inclina hacia el lado que pesa más, y la pesa vuelve. |
| 2.º fallo | Los puntos de los dos platos se emparejan de uno en uno y los que faltan parpadean. |
| 3.er fallo | Lalo señala el bloque: la pesa correcta sube sola al plato. |

### B. La puerta de las monedas

Una puerta del zoco con un precio en puntos y bloques con monedas de 1, 2 y 5; cada golpe echa una moneda en la bandeja. Usa la pieza de la puerta (`pared`), con golpes que suman. Tipo en los datos: `coin-gate`.

- 3-4 años: pagar justo de 1 a 3 con monedas de 1.
- 5-6 años: pagar justo hasta 10 con monedas de 1, 2 y 5.
- 7-8 años: pagar justo hasta 20 con el menor número de monedas o con la forma que pide el cartel.

| Momento | Qué pasa |
|---|---|
| Acierta | La bandeja suena, el mercader asiente y la puerta se abre. |
| 1.er fallo | Sobra dinero: las monedas vuelven a los bloques y el precio parpadea. |
| 2.º fallo | Los puntos del precio se tapan con los de las monedas y se ve cuánto falta. |
| 3.er fallo | Lalo señala el bloque: las monedas justas caen solas. |

### C. La caravana

Una caravana de camellos a la que suben o de la que bajan camellos a la vista del niño, y que espera saber cuántos quedan; los bloques llevan cantidades. Usa la pieza del transporte (`transporte`). Tipo en los datos: `caravan`.

- 3-4 años: uno más o uno menos, hasta 5.
- 5-6 años: suben o bajan hasta 4 camellos, hasta 10 en total.
- 7-8 años: dos cambios seguidos, hasta 20.

| Momento | Qué pasa |
|---|---|
| Acierta | Los camellos se ponen en marcha y uno lleva a Rufo al otro lado del desierto. |
| 1.er fallo | Los camellos se numeran con campanadas y la cantidad elegida no coincide. |
| 2.º fallo | Se repite despacio cómo suben o bajan los camellos. |
| 3.er fallo | Lalo señala el bloque: la cantidad correcta se marca sola. |

### D. Los azulejos de la fuente

Un estanque con azulejos que llevan puntos o sumas y una fuente que muestra un número. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `fountain-tiles`.

- 3-4 años: pisar los azulejos con tantos puntos como la fuente, hasta 3.
- 5-6 años: pisar los azulejos cuyos dos grupos de puntos suman el número de la fuente, hasta 5.
- 7-8 años: pisar los azulejos cuya suma en cifras da el número de la fuente, hasta 10.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada azulejo bueno enciende un chorro de la fuente. |
| 1.er fallo | El número de la fuente se ilumina con sus puntos. |
| 2.º fallo | Los azulejos buenos brillan de uno en uno. |
| 3.er fallo | Lalo vuela sobre el camino bueno: los azulejos malos se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma, y hasta 165 s desde el 9.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Dunas al amanecer | `dunas` | A ×3 | Uno más | Reto A con demostración; aparece: jerbo |
| 2 | Oasis | `oasis` | A ×3 | Pesa lo mismo | Primeros escalones; aparece: langosta |
| 3 | Camino de caravanas | `camino-caravanas` | A ×3 | Paga justo | Aparece: escorpión |
| 4 | Murallas rojas | `murallas-rojas` | A ×2, B ×2 | Los que se van | Reto B con demostración; primeros fosos |
| 5 | Zoco de telas | `zoco` | B ×4 | Se juntan las cestas | Primeros surtidores; aparece: brasero |
| 6 | Callejas de noche, con faroles | `callejas-noche` | A ×2, B ×2 | ¿Cuántos hay debajo? | — |
| 7 | Huerta con norias | `huerta-norias` | A ×2, C ×2 | La estrella que falta | Reto C con demostración; aparece: halcón |
| 8 | Patio de los naranjos | `patio-naranjos` | B ×2, C ×2 | El tablero | — |
| 9 | Taller de azulejos | `taller-azulejos` | A, B, C ×2, D | Faroles dobles | Reto D con demostración |
| 10 | Jardín de los surtidores | `jardin-surtidores` | B ×2, C ×2, D | El cuento del zoco | Aparece: pavo real autómata |
| 11 | Observatorio, con las primeras estrellas | `observatorio-estrellas` | A, B, C, D ×2 | Haz el número | Los fosos más largos |
| 12 | Patio de la cúpula | `patio-cupula` | A, B, C ×2, D | Repaso del jardín | Termina en la bandera, como todos |
| Castillo | La casa de los sabios: la biblioteca bajo la cúpula de la estrella | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla de la estrella de azulejos |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 3 | 4 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 10 | 11 | 11 |
| Fosos | 0 | 0 | 0 | 2 | 3 | 3 | 3 | 4 | 4 | 5 | 5 | 6 |

- **Fosos** de una baldosa hasta el nivel 6 y anchos desde el 7.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale el pavo real autómata.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | Pesas de tamaños muy distintos | Pesas que se llevan uno |
| B | Precios que se pagan con una o dos monedas | Precios altos, que piden combinar tres monedas o más; con 3-4 años, siempre con monedas de 1 |
| C | Sube o baja un solo camello | Suben o bajan los más que admite su edad, y las opciones se llevan uno |
| D | Los azulejos malos tienen muchos más puntos o muchos menos | Los azulejos malos se llevan uno con la fuente |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | Uno más | `one-more` | uno más, hasta 5 | uno más o uno menos, hasta 10 | diez más o diez menos, hasta 50 |
| 2 | Pesa lo mismo | `scale-equal` | qué plato pesa igual | qué pesa falta, hasta 10 | qué pesa falta, hasta 20 |
| 3 | Paga justo | `pay-exact` | monedas de 1, hasta 3 | monedas de 1, 2 y 5, hasta 10 | dos formas de pagar lo mismo |
| 4 | Los que se van | `camels-left` | de 3 se va 1 | restar hasta 10 con dibujos | restar hasta 20 |
| 5 | Se juntan las cestas | `join-baskets` | juntar 1 y 1, o 2 y 1 | sumar hasta 10 con dibujos | sumar hasta 20 |
| 6 | ¿Cuántos hay debajo? | `hidden-dates` | hay 3 y tapo 1 | cuántos hay tapados, hasta 8 | cuántos hay tapados, hasta 15 |
| 7 | La estrella que falta | `missing-tile` | la pieza de otro color | la pieza que sigue la trama | la pieza que cierra una estrella con giro |
| 8 | El tablero | `chess-path` | la casilla del color que toca | avanzar 2 o 3 casillas | avanzar y retroceder en el tablero |
| 9 | Faroles dobles | `double-lamp` | dos iguales | el doble, hasta 10 | el doble o la mitad, hasta 20 |
| 10 | El cuento del zoco | `market-story` | qué pasa: vienen o se van | elegir el dibujo que cuenta la suma | elegir la operación que cuenta el dibujo |
| 11 | Haz el número | `make-number` | formar 3 de dos maneras | formar 5 a 10 con dos grupos | formar 10 a 20 con tres grupos |
| 12 | Repaso del jardín | `garden-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Cuentas escritas y primeras lecturas

Cuatro niveles cambian su tercera pregunta con 5-6 y 7-8 años. Las otras dos siguen la tabla, y cada nivel lleva cuentas o lectura, no las dos. Con 3-4 años no cambia nada.

- **Los que se van (nivel 4)**: una resta. 5-6 años, hasta 10, con los camellos y la cuenta («8 − 3»). 7-8 años, hasta 20, solo con la cuenta («15 − 6»).
- **Se juntan las cestas (nivel 5)**: una suma. 5-6 años, hasta 10, con las cestas y la cuenta («4 + 3»). 7-8 años, hasta 20, solo con la cuenta («8 + 6»).
- **Paga justo (nivel 3)**: leer una cosa del zoco. 5-6 años, ver una cesta y elegir entre CESTA, SACO y JARRA. 7-8 años, leer NARANJA y elegir su dibujo.
- **La estrella que falta (nivel 7)**: leer algo de la huerta. 5-6 años, ver una noria y elegir entre NORIA, FUENTE y PALMA. 7-8 años, leer ESTRELLA y elegir su dibujo.

Las palabras van en mayúsculas, de dos sílabas con 5-6 años y de hasta tres con 7-8. Se lee el contenido, nunca lo que hay que hacer. La pista enseña el dibujo de cada palabra o las cosas que se cuentan, así que quien aún no lee también puede acertar. En el repaso y en el castillo sale como mucho una de estas preguntas; los retos no cambian.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Jerbo | `jerboa` | 1 | patrulla con parada | Va a saltitos y cada poco se para a mirar alrededor: entonces se salta. |
| Langosta | `locust` | 2 | fila en ondas | Vuela sola, sube y baja; se pasa por debajo cuando sube. |
| Escorpión | `scorpion` | 3 | patrulla | Camina un tramo corto con la cola en alto. |
| Brasero | `brazier` | 5 | asoma | Suelta chispas hacia arriba siempre en el mismo sitio; antes se pone más rojo. |
| Halcón | `falcon` | 7 | picado | Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. |
| Pavo real autómata | `water-peacock` | 10 | rueda | Es una máquina de latón. Abre la cola en abanico para avisar y corre hasta el otro extremo: entonces se salta. |

## Selector y desbloqueo

El botón del mundo lleva una estrella de azulejos. Se abre al terminar el nivel 12 de Roma (`gate: { after: { world: 'roma', level: 12 } }`, sin `openAge`). Mientras se construye lleva `devOnly: true`.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 5 años ve que la balanza se iguala o solo prueba pesas? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La voz grabada: todo se explica con dibujos, animación y Lalo.
- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
