# Mundo 6: El agua de Roma

Diseño y [boceto](https://claude.ai/artifact/5i31mAK9sgEA7LAqMAiRpP) aprobados por Rafael el 24 de diciembre de 2026. Desarrolla el mundo 6 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-6-roma/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 6. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

La **fuente** de la ciudad está seca. Rufo sigue la calzada hasta el manantial y ayuda a la ingeniera a terminar el **acueducto**. Aquí el niño aprende a **agrupar y contar por grupos**: hacer filas iguales, contar de 2 en 2, de 5 en 5 y de 10 en 10, y separar decenas y sueltos. Es la semilla de la multiplicación.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **dos caminos a la vez**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** El barco de trigo entra en el puerto. En la plaza, la fuente gotea y se seca, y la ingeniera despliega el plano del acueducto.

**Meta en el mapa.** Acueducto de 12 arcos: cada nivel terminado levanta un arco del acueducto, de izquierda a derecha.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Se cierra el último arco y el agua corre por encima de los doce.
2. La fuente de la plaza vuelve a saltar y la gente la celebra.
3. El agua que sobra sigue por una acequia, cruza el campo y llega a un jardín con azulejos. Así se abre el mundo 7, los árabes.

Si el mundo 7 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino va del puerto a la ciudad: puerto, calzada, mercado, campo de olivos, campamento, taller de ánforas, puente, acueducto en obras, colina de los pinos, termas, foro y plaza de la fuente; después, la casa del agua, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: acueducto de 12 arcos. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 de Egipto, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.

Aprobadas con el boceto el mismo día:

- **Nombre**: «El agua de Roma».
- **Las legiones construyen**: hacen calzadas y puentes. No hay batallas, gladiadores ni armas en uso.
- **I, V y X son dibujos de grupos** (1, 5 y 10) y solo aparecen con 7-8 años, junto a su cantidad.
- **Los grupos se ven siempre**: cada grupo va en su caja, su fila o su cesta, para contarlo de un vistazo.
- **Un color de marco por tamaño de grupo**: 2 verde, 3 ocre, 5 teja y 10 azul, siempre iguales en retos, pruebas y castillo.
- **En el castillo, las cajas viajan en barca**: es el carro del mercado sobre el agua del depósito, con las mismas reglas.

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (1 de enero de 2027); Rafael puede cambiarlas:

- **Dos caminos** en los niveles 5, 8, 10 y 12. El acueducto va a 2,85 baldosas: desde el suelo no se alcanza, se sube por su escalera y se baja por cualquier hueco.
- **Poder del mundo: el carro** (`drive`). Rufo corre un 25 % más y, a su paso, los fosos se cubren de losas. Cerca de un reto se pliega, como los demás.
- **Doce amigos**, uno por nivel: cormorán, golondrina, gallina, mochuelo, águila, lirón, tejón, comadreja, pico picapinos, salamandra, faisán y cigüeña.
- **El perro guardián** corre a 90 px/s y pincha solo en el cuerpo, para que haya tiempo de saltarlo.

## Dirección de arte

- **Paleta y luz**: piedra clara, terracota, rojo de teja y verde olivo, con luz de tarde mediterránea.
- **Grupos**: mismo marco para el mismo tamaño de grupo, para que 5 siempre se reconozca igual: 2 verde olivo `#6E7F3A`, 3 ocre `#C4872B`, 5 teja `#B5432E` y 10 azul de agua `#2F6D86`.
- **Personajes**: la ingeniera, con túnica corta, compás y plano, y una legión de constructores con palas.
- **Sonido**: pasos en fila, martillos, agua que corre y flauta.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: dos caminos a la vez

- En algunos tramos el recorrido se divide: arriba, por el acueducto; abajo, por la calzada. Los dos llegan al mismo sitio.
- Se sube por una escalera de piedra al empezar el tramo y se puede bajar al de abajo en cualquier momento.
- Los bloques «?» van por parejas, uno en cada camino: al golpear uno, su pareja se apaga. Así ningún camino da más galletas ni hace perder estrellas.
- Es un dato del recorrido: una lista `caminos` con el inicio, el final y los bloques de cada piso.
- **Riesgo**: el recuento de galletas de la fase cambia: las parejas cuentan una vez, y se prueba con los dos caminos.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. La legión en filas

Una puerta de muralla cerrada y, delante, una legión en filas iguales a la que le faltan soldados en una fila; los bloques llevan grupos de soldados. Usa la pieza de la puerta (`pared`). Tipo en los datos: `legion-rows`.

- 3-4 años: completar una fila de 2, entre dos bloques.
- 5-6 años: completar una fila de 3 a 5 para que todas sean iguales, entre tres bloques.
- 7-8 años: elegir entre tres cifras cuántos soldados hay en total, con 2 a 4 filas de 2 a 5.

| Momento | Qué pasa |
|---|---|
| Acierta | La fila se completa, la legión saluda a la vez y abre la puerta. |
| 1.er fallo | Los soldados elegidos se colocan, la fila queda corta o sobresale y vuelven a su bloque. |
| 2.º fallo | Las filas dan un paso de una en una, con un golpe de tambor por soldado. |
| 3.er fallo | Lalo señala el bloque: los soldados que faltan se colocan solos. |

### B. Los arcos del acueducto

Un puente al que le falta un arco y un cartel con las piedras que necesita; los bloques llevan montones de piedras. Usa la pieza del hueco (`hueco`). Tipo en los datos: `arch-stones`.

- 3-4 años: elegir el montón de 1 a 5 piedras que pide el cartel, entre dos.
- 5-6 años: contar de 2 en 2 hasta 10 y elegir el montón que lo completa, entre tres.
- 7-8 años: contar de 5 en 5 hasta 30 o de 10 en 10 hasta 50 y elegir la cifra, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | Las piedras suben grupo a grupo y cierran el arco. |
| 1.er fallo | El arco se queda sin clave o le sobra una piedra, y se desmonta despacio. |
| 2.º fallo | Los grupos del cartel se encienden de uno en uno con una nota que sube. |
| 3.er fallo | Lalo señala el bloque: las piedras correctas cierran el arco solas. |

### C. El carro del mercado

Un carro con cajas que deben llevar todas lo mismo y a las que les falta fruta; los bloques llevan fruta. Usa la pieza del transporte (`transporte`). Tipo en los datos: `market-cart`.

- 3-4 años: llenar 2 cajas con lo mismo, de 1 a 3 frutas cada una.
- 5-6 años: llenar cajas de 5: cuántas frutas faltan en la última.
- 7-8 años: elegir cuántas cajas de 10 y cuántos sueltos hacen el número del pedido, hasta 50.

| Momento | Qué pasa |
|---|---|
| Acierta | Las cajas se cierran, los bueyes arrancan y el carro cruza con Rufo. |
| 1.er fallo | La fruta no llena la caja o se desborda, y vuelve a su bloque. |
| 2.º fallo | Los huecos de la caja parpadean de uno en uno. |
| 3.er fallo | Lalo señala el bloque: la fruta correcta llena la caja sola. |

### D. Las losas de la calzada

Un tramo de calzada inundado con losas que llevan grupos de puntos y, en la orilla, un miliario con el grupo que se busca. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `road-slabs`.

- 3-4 años: pisar las losas con el mismo grupo de 2 o 3.
- 5-6 años: pisar las losas con la misma cantidad, hasta 6, aunque los puntos estén colocados de otra forma.
- 7-8 años: pisar las losas que valen lo mismo que el miliario, con I, V y X como grupos de 1, 5 y 10.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada losa buena suena con tantos golpes como puntos lleva. |
| 1.er fallo | El grupo del miliario se ilumina. |
| 2.º fallo | Las losas buenas brillan de una en una. |
| 3.er fallo | Lalo vuela sobre el camino bueno: las losas malas se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma; hasta 165 s desde el 10, que llevan cinco retos y más fosos y rivales que ningún mundo anterior. Además del 5, tienen un tramo con dos caminos el 8, el 10 y el 12.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Puerto al amanecer | `puerto-romano` | A ×3 | Filas iguales | Reto A con demostración; aparece: rata de puerto |
| 2 | Calzada entre cipreses | `calzada` | A ×3 | De dos en dos | Primeros escalones; aparece: urraca |
| 3 | Mercado | `mercado-romano` | A ×3 | Manos de cinco | Aparece: oca |
| 4 | Campo de olivos | `olivares` | A ×2, B ×2 | Cajas con lo mismo | Reto B con demostración; primeros fosos |
| 5 | Campamento de la legión | `campamento` | B ×4 | Decenas y sueltos | Primer tramo con dos caminos; aparece: ánfora |
| 6 | Taller de ánforas, de noche con hornos | `alfareria` | A ×2, B ×2 | ¿Cuántos grupos? | — |
| 7 | Puente sobre el río | `puente-romano` | A ×2, C ×2 | Los arcos que siguen | Reto C con demostración; aparece: jabalí |
| 8 | Acueducto en obras | `acueducto-obras` | B ×2, C ×2 | El mosaico | — |
| 9 | Colina de los pinos | `colina-pinos` | A, B, C ×2, D | El que sobra | Reto D con demostración |
| 10 | Termas con vapor | `termas` | B ×2, C ×2, D | I, V y X | Aparece: perro guardián |
| 11 | Foro de columnas | `foro` | A, B, C, D ×2 | Las jarras del agua | Los fosos más largos |
| 12 | Plaza de la fuente, al atardecer | `plaza-fuente` | A, B, C ×2, D | Repaso de Roma | Termina en la bandera, como todos |
| Castillo | La casa del agua: el depósito donde el acueducto entra en la ciudad | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del arco |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 3 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 9 | 10 | 11 | 11 |
| Fosos | 0 | 0 | 0 | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 |

- **Fosos** de una baldosa hasta el nivel 6 y anchos desde el 7.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale el perro guardián.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | Falta un soldado o sobran varios: se ve de lejos | Las opciones se llevan uno y las filas son las más largas de su edad |
| B | Montones de tamaños muy distintos | Montones que se llevan un solo grupo |
| C | Falta una sola fruta o una sola caja | Faltan varias y las opciones se llevan una |
| D | Los puntos van colocados como en el miliario | Los puntos van colocados de otra forma y las losas malas se llevan uno |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | Filas iguales | `equal-rows` | la fila que tiene lo mismo | cuántos faltan en la fila | qué grupo hace filas iguales |
| 2 | De dos en dos | `count-pairs` | cuántas sandalias, hasta 4 | contar parejas hasta 10 | contar parejas hasta 20 |
| 3 | Manos de cinco | `fives` | una mano, 5 dedos | dos manos: 10 | de 5 en 5 hasta 30 |
| 4 | Cajas con lo mismo | `same-boxes` | la caja igual entre dos | repartir 6 en 2 cajas | repartir 12 en 3 o 4 cajas |
| 5 | Decenas y sueltos | `tens-ones` | un puñado y uno más | una caja de 10 y sueltos, hasta 15 | hasta 5 cajas y sueltos |
| 6 | ¿Cuántos grupos? | `how-many-groups` | contar 2 o 3 cestas | grupos de 3 dentro de 9 | grupos de 2 a 5 dentro de 20 |
| 7 | Los arcos que siguen | `arch-pattern` | serie de alto y bajo | serie que crece de 2 en 2 | serie que crece de 5 en 5 |
| 8 | El mosaico | `mosaic-count` | cuántas piezas de un color, hasta 3 | cuántas en 2 filas iguales | cuántas en un rectángulo, por filas |
| 9 | El que sobra | `leftover` | quién se queda sin pareja | si sobra uno al hacer parejas | cuántos sobran al hacer grupos de 3 |
| 10 | I, V y X | `roman-signs` | uno o muchos | un grupo de 5 y uno suelto | leer I, V y X hasta 20 |
| 11 | Las jarras del agua | `water-jars` | llenar 2 jarras iguales | cuántas jarras con 2 cubos cada una | cuántos cubos para 4 jarras |
| 12 | Repaso de Roma | `roman-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Sumas, restas y primeras palabras

Regla de Rafael (24 de diciembre de 2026): desde el mundo 4, las pruebas de la bandera pueden incluir sumas, restas y preguntas para niños que empiezan a leer. Aquí se añaden sin quitar lo que enseña cada nivel: como mucho una de las tres preguntas, la **tercera**. Un nivel lleva cuentas o lectura, no las dos.

| Nivel | Clase | 5-6 años | 7-8 años |
|---|---|---|---|
| 1 | cuentas | — | a la fila de 8 le faltan: 8 − 5 |
| 2 | cuentas | sumar parejas: 2 + 2 + 2 | — |
| 3 | cuentas | 5 y sueltos: 5 + 3 | — |
| 4 | lectura | ver el dibujo y tocar su palabra: CUBO | leer la palabra de la caja: GRANADA |
| 5 | cuentas | — | una decena y sueltos: 10 + 4 |
| 6 | cuentas | quitar: 6 − 2 | quitar un grupo: 12 − 3 |
| 8 | lectura | ver el dibujo y tocar su palabra: OCA | leer la palabra del mosaico: JABALÍ |
| 9 | cuentas | quitar las parejas: 7 − 6 | quitar los grupos: 11 − 9 |
| 10 | cuentas | — | sumar signos: X + V |
| 11 | lectura | ver el dibujo y tocar su palabra: JARRA | leer LLENA o VACÍA y tocar la jarra |

- **3-4 años**: sin cambios, ni operaciones escritas ni palabras.
- **5-6 años**: sumas o restas hasta 10, con dibujos y signos; palabras de dos sílabas en mayúsculas, junto a un dibujo.
- **7-8 años**: sumas o restas hasta 20, en cifras; palabras de hasta tres sílabas en mayúsculas, sin dibujo al lado. Se responde tocando un dibujo.
- **Se lee el contenido, nunca la consigna.** La pista de Lalo enseña las cosas que se cuentan o el dibujo de la palabra.
- El nivel 7 no cambia. El repaso lleva como mucho una de estas preguntas, también la tercera.
- Vale también para las dos preguntas del castillo: solo la segunda puede ser de sumar, restar o leer. Los retos del recorrido no cambian.
- Multiplicar y dividir queda para el mundo 8 en adelante.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Rata de puerto | `harbor-rat` | 1 | patrulla | Corretea de un lado a otro con el rabo en alto; es baja y se salta. |
| Urraca | `magpie` | 2 | fila en ondas | Vuela sola, sube y baja; se pasa por debajo cuando sube. |
| Oca | `goose` | 3 | patrulla | Pasea de lado a lado y grazna al darse la vuelta. |
| Ánfora | `amphora` | 5 | rueda | Rueda por un tramo corto; antes se balancea. |
| Jabalí | `boar` | 7 | patrulla con parada | Trota y cada poco se para a escarbar: entonces se salta. |
| Perro guardián | `guard-dog` | 10 | rueda | Vigila sentado, se agacha y gruñe para avisar, y corre hasta el otro extremo: entonces se salta. |

## Selector y desbloqueo

El botón del mundo lleva tres arcos de acueducto. Se abre al terminar el nivel 12 de Egipto (`gate: { after: { world: 'egipto', level: 12 } }`, sin `openAge`). Mientras se construye lleva `devOnly: true`.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 6 años cuenta los grupos de un vistazo o vuelve a contar de uno en uno? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La voz grabada: todo se explica con dibujos, animación y Lalo.
- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
