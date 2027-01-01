# Mundo 5: La punta de la pirámide

Aprobado por Rafael el 24 de diciembre de 2026, junto con su [boceto](https://claude.ai/artifact/LfMXmYZi5QENHSxgLMq2E5). Desarrolla el mundo 5 de `docs/PLAN-MUNDOS.md`. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-5-egipto/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 5. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

A la gran pirámide le falta su **punta dorada**. Rufo la lleva Nilo arriba, del delta a la obra, y los escribas le dejan mensajes con dibujos. Aquí el niño aprende que **un signo puede significar otra cosa**, la idea que hay detrás de leer: busca signos en una leyenda, lee un número egipcio y sigue un mensaje en orden.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **bloques que se empujan**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** La hoguera del clan ilumina el dibujo de un sol y tres triángulos. La pared se abre a la orilla del Nilo, donde la escriba entrega a Rufo la punta dorada en una bolsa de lino.

**Meta en el mapa.** Pirámide de 12 bloques: cada nivel terminado pone un bloque de la pirámide, de abajo arriba.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Se pone el último bloque y la rampa llega hasta la cima.
2. Rufo coloca la punta dorada y el sol la enciende.
3. El brillo cruza el mar y lo ve un barco cargado de trigo, que zarpa hacia una ciudad de arcos. Así se abre el mundo 6, Roma.

Si el mundo 6 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino sigue el Nilo: delta, papiros, aldea de adobe, palmeral, cantera, embarcadero, desierto rojo, templo de columnas, jardín del templo, taller de la escriba, rampa y pie de la gran pirámide; después, el taller de la escriba, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: pirámide de 12 bloques. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 de la prehistoria, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.
- **Cálculo y lectura en la bandera**: desde el mundo 4, las pruebas de la bandera pueden incluir sumas, restas y pruebas para niños que empiezan a leer.

Propuestas aprobadas ese mismo día con el boceto:

- **Nombre**: «La punta de la pirámide».
- **Signos propios**: un repertorio cerrado de 12 signos dibujados para el juego (sol, agua, ave, ojo, pan, barca, junco, estrella, mano, casa, pez y flor). No son jeroglíficos reales ni forman palabras.
- **Números egipcios simplificados**: un palito vale 1 y un asa vale 10, como en los de verdad.
- **Sin tumbas, momias ni maldiciones**: la pirámide es una obra en marcha.
- **El signo girado no vale**: en «El mismo signo», a los 7-8 años, es una trampa; la respuesta es el que está derecho.
- **Parejas que forman otra cosa**: casa y agua hacen barca; sol y junco hacen flor; ave y agua hacen pez.
- **Regla de la pirámide**: en «La pirámide de bloques», a los 7-8 años, dos signos iguales suben igual y dos distintos suben como estrella.

De Rafael (28 de diciembre de 2026):

- **Rivales propios**: desde el mundo 4, cada mundo tiene personajes rivales nuevos acordes a su tema, en el plan y en el boceto.
- **La dificultad de las fases va aumentando.**

Cómo se aplica aquí, aprobado ese mismo día: la cría de cocodrilo y el martín pescador sustituyen al erizo y a la abeja, el milano entra en el nivel 10, y la subida es la de «Cómo sube la dificultad».

## Dirección de arte

- **Paleta y luz**: caliza dorada, turquesa del Nilo y verde de papiro, con un sol alto que da sombras cortas.
- **Signos**: grabados en la piedra y pintados de azul, rojo ocre y negro; cada uno se distingue también por su silueta.
- **Personajes**: la escriba, con túnica de lino y paleta de tinta, y los obreros de la obra, de piel morena y proporciones reales.
- **Sonido**: cincel, agua, arpa y viento de arena.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: bloques que se empujan

- Rufo empuja un bloque de piedra al andar contra él y se sube encima para llegar más alto.
- Cada bloque corre por un carril marcado en el suelo y se para en un tope. No se puede pasar de largo, caer a un foso ni dejar a Rufo encerrado.
- Solo hace falta empujar hacia la derecha, en el sentido de la marcha. Si el niño se lo salta, el camino de abajo también llega a la bandera.
- Es un dato del recorrido: una lista `empujables` con el inicio (`x`), el tope (`tope`) y el alto (`alto`) de cada bloque, en baldosas. Junto al tope hace falta una plataforma a la que no se llegue desde el suelo.
- **Riesgo**: el bloque se mueve con la física del zorro: se prueba que no lo aplasta contra una pared ni lo empuja a través de ella.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. La puerta de los signos

Una puerta de templo con un signo grabado y, al lado, un muro con la leyenda que dice qué dibujo corresponde a cada signo; los bloques llevan dibujos. Usa la pieza de la puerta (`pared`). Tipo en los datos: `sign-door`.

- 3-4 años: encontrar entre dos bloques el mismo dibujo que hay en la puerta.
- 5-6 años: mirar la leyenda de tres signos y elegir entre tres bloques lo que significa el de la puerta.
- 7-8 años: leer un mensaje de 2 o 3 signos y elegir entre tres bloques la tira de dibujos que dice lo mismo.

| Momento | Qué pasa |
|---|---|
| Acierta | El dibujo vuela a la puerta, el signo se ilumina y la puerta sube. |
| 1.er fallo | El dibujo elegido se posa junto al signo, no se ilumina y vuelve a su bloque. |
| 2.º fallo | El signo de la puerta brilla a la vez que su pareja en la leyenda. |
| 3.er fallo | Lalo señala el bloque: el dibujo correcto vuela solo a la puerta. |

### B. El puente de los escribas

Un puente de piedra con un hueco y, encima, una losa con un número escrito con palitos, que valen 1, y asas, que valen 10; los bloques llevan cantidades de piedras. Usa la pieza del hueco (`hueco`). Tipo en los datos: `scribe-bridge`.

- 3-4 años: leer de 1 a 5 palitos y elegir entre dos grupos de piedras.
- 5-6 años: leer un asa y de 0 a 5 palitos (de 10 a 15) y elegir entre tres grupos, con las decenas en cestas de 10.
- 7-8 años: leer de 1 a 5 asas y hasta 9 palitos, como mucho 50, y elegir entre tres cifras.

| Momento | Qué pasa |
|---|---|
| Acierta | Las piedras vuelan al hueco y forman el tramo que falta. |
| 1.er fallo | Las piedras elegidas no llenan el hueco o no caben, y vuelven. |
| 2.º fallo | Cada asa se abre en diez palitos y todos suenan de uno en uno. |
| 3.er fallo | Lalo señala el bloque: las piedras correctas se colocan solas. |

### C. La barca del Nilo

Una barca de papiro en la orilla y un mensaje de signos que dice qué hay que cargar; los bloques llevan cargas. Usa la pieza del transporte (`transporte`). Tipo en los datos: `nile-boat`.

- 3-4 años: cargar la cosa que muestra el mensaje, entre dos bloques.
- 5-6 años: cargar las dos cosas del mensaje, elegidas en un solo bloque entre tres.
- 7-8 años: cargar la cosa y la cantidad que piden el signo y los palitos, entre tres bloques.

| Momento | Qué pasa |
|---|---|
| Acierta | La carga sube a la barca, se iza la vela y la barca cruza con Rufo. |
| 1.er fallo | La carga baja a la barca, el barquero niega con la cabeza y la devuelve. |
| 2.º fallo | Cada signo del mensaje se enciende junto a su dibujo. |
| 3.er fallo | Lalo señala el bloque: la carga correcta sube sola. |

### D. Las losas del templo

Un estanque con losas grabadas y, en la orilla, un mensaje de signos que marca el orden en que se pisan. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `temple-slabs`.

- 3-4 años: pisar solo las losas con el signo del mensaje.
- 5-6 años: pisar alternando los dos signos del mensaje, siempre en su orden.
- 7-8 años: pisar repitiendo los tres signos del mensaje, siempre en su orden.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada losa buena suena con su nota y el mensaje avanza un signo. |
| 1.er fallo | El signo que tocaba se ilumina en el mensaje. |
| 2.º fallo | Las losas buenas brillan de una en una siguiendo el mensaje. |
| 3.er fallo | Lalo vuela sobre el camino bueno: las losas malas se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Delta al amanecer | `delta-nilo` | A ×3 | El mismo signo | La escriba da a Rufo la bolsa con la punta; reto A con demostración; aparece: cría de cocodrilo |
| 2 | Orilla de papiros | `papiros` | A ×3 | ¿Qué significa? | Primeros escalones; aparece: martín pescador |
| 3 | Aldea de adobe | `aldea-adobe` | A ×3 | El número de los palitos | Aparece: escarabajo |
| 4 | Palmeral | `palmeral` | A ×2, B ×2 | El mensaje en orden | Reto B con demostración; primeros fosos |
| 5 | Cantera de caliza | `cantera-caliza` | B ×4 | El signo borrado | Primeros bloques que se empujan; aparece: cobra |
| 6 | Embarcadero | `embarcadero-nilo` | A ×2, B ×2 | La carga del barco | — |
| 7 | Desierto rojo | `desierto-rojo` | A ×2, C ×2 | Dos signos, una cosa | Reto C con demostración; aparece: remolino de arena |
| 8 | Templo de columnas | `templo-columnas` | B ×2, C ×2 | Busca en el muro | — |
| 9 | Jardín del templo, con estanque | `jardin-templo` | A, B, C ×2, D | Escribe el mensaje | Reto D con demostración |
| 10 | Taller de papiro | `taller-escriba` | B ×2, C ×2, D | El código secreto | Aparece: milano |
| 11 | Rampa de la obra | `rampa-obra` | A, B, C, D ×2 | La pirámide de bloques | Los fosos más largos |
| 12 | Pie de la gran pirámide, al atardecer | `pie-piramide` | A, B, C ×2, D | Repaso de Egipto | Termina en la bandera, como todos |
| Castillo | El taller de la escriba: una sala de columnas pintadas junto a la pirámide | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del ojo |

## Cómo sube la dificultad

Los mandos y las reglas no cambian: sube lo que hay en el camino y lo que piden los retos. Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`: ningún nivel tiene menos rivales ni menos fosos que el anterior, ni que el mismo nivel de la prehistoria.

| Nivel | Rivales | Rival nuevo | Fosos | En el camino | Retos |
|---|---|---|---|---|---|
| 1 | 2 | cría de cocodrilo | 0 | Suelo llano | 3 |
| 2 | 3 | martín pescador | 0 | Escalones | 3 |
| 3 | 4 | escarabajo | 0 | Escalones | 3 |
| 4 | 5 | — | 2 | Primeros fosos, estrechos | 4 |
| 5 | 6 | cobra | 2 | Plataformas y un bloque que se empuja | 4 |
| 6 | 7 | — | 3 | Fosos estrechos | 4 |
| 7 | 8 | remolino de arena | 3 | Fosos anchos | 4 |
| 8 | 8 | — | 4 | Dos bloques que se empujan | 4 |
| 9 | 9 | — | 4 | Todo lo anterior | 5 |
| 10 | 10 | milano | 4 | Todo lo anterior | 5 |
| 11 | 11 | — | 5 | Los fosos más largos | 5 |
| 12 | 11 | — | 6 | Todo junto, con los fosos más largos | 5 |

Con 3-4 años hay como mucho cuatro rivales por nivel y no sale el milano.

Cada reto tiene tres **grados** dentro de su edad: el 1 en el nivel que lo presenta, el 3 desde el nivel 10 (el D, desde el 11) y el 2 en los demás. Los valores se cierran al programar cada uno:

| Reto | Edad | Grado 1 | Grado 2 | Grado 3 |
|---|---|---|---|---|
| A | 3-4 años | dos dibujos muy distintos | dos dibujos cualesquiera | dos dibujos parecidos |
| A | 5-6 años | leyenda de signos muy distintos | leyenda de signos cualesquiera | leyenda de signos parecidos |
| A | 7-8 años | mensaje de 2 signos | mensaje de 3 signos | 3 signos, y una tira con los mismos en otro orden |
| B | 3-4 años | de 1 a 3 palitos | de 1 a 5 | de 1 a 5, y el otro grupo se lleva uno |
| B | 5-6 años | de 10 a 12 | de 10 a 15 | de 10 a 15, y los otros grupos se llevan uno |
| B | 7-8 años | hasta 20 | hasta 35 | hasta 50, con asas y palitos cambiados (24 y 42) |
| C | 3-4 años | dos cargas muy distintas | dos cargas cualesquiera | dos cargas parecidas |
| C | 5-6 años | las otras cargas no comparten nada | una comparte una de las dos cosas | las dos comparten una de las dos cosas |
| C | 7-8 años | hasta 3 cosas | hasta 5 | hasta 9, y las otras cantidades se llevan una |
| D | todas | las losas malas, muy distintas | las losas malas, cualesquiera | las losas malas, parecidas |

Las pruebas de la bandera ya cambian de tipo en cada nivel. Las pistas y la ayuda de Lalo al tercer fallo son las mismas en los tres grados: el niño nunca se queda atascado.

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba. En seis de ellas, la tercera puede ser de cuentas o de lectura.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | El mismo signo | `sign-pairs` | el signo igual entre dos | el signo igual entre tres parecidos | el signo igual entre cuatro, con uno girado |
| 2 | ¿Qué significa? | `sign-legend` | unir un signo con su dibujo, con la leyenda a la vista | leyenda de tres signos | leyenda de cuatro signos y mensaje de dos |
| 3 | El número de los palitos | `egypt-count` | de 1 a 5 palitos | un asa y hasta 5 palitos | de 1 a 5 asas con palitos, hasta 50 |
| 4 | El mensaje en orden | `sign-order` | qué signo va primero | ordenar tres dibujos según el mensaje | encontrar el dibujo que no está en su sitio |
| 5 | El signo borrado | `missing-sign` | serie de un signo que se repite | serie de dos signos | serie de tres signos |
| 6 | La carga del barco | `boat-load` | una cosa | dos cosas | cosa y cantidad |
| 7 | Dos signos, una cosa | `two-for-one` | elegir qué dibujo forman dos partes iguales | unir dos signos para formar otro | deducir qué signo falta para formarlo |
| 8 | Busca en el muro | `sign-hunt` | encontrar un signo grande | encontrar tres iguales | contar cuántas veces sale un signo |
| 9 | Escribe el mensaje | `write-message` | poner un signo | poner dos signos en orden | poner tres signos en orden |
| 10 | El código secreto | `secret-code` | cambiar un color por un signo | cambiar dos dibujos por sus signos | leer tres signos con una leyenda nueva |
| 11 | La pirámide de bloques | `pyramid-rows` | completar la fila de abajo | qué bloque sigue la regla de la fila | qué signo va arriba según los dos de abajo |
| 12 | Repaso de Egipto | `egypt-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Cuentas y primeras palabras

En seis niveles, la tercera pregunta es de cuentas o de lectura, nunca de las dos cosas. Las dos primeras son siempre las de la tabla de arriba. A los 3-4 años no cambia nada.

| Nivel | Prueba | 5-6 años | 7-8 años |
|---|---|---|---|
| 2 | ¿Qué significa? | — | leer: qué palabra, entre tres, dice lo mismo que el signo |
| 3 | El número de los palitos | sumar los palitos de dos losas, hasta 10 | sumar asas y palitos de dos losas, hasta 20 |
| 6 | La carga del barco | — | restar: cuánta carga queda al bajar una parte, hasta 20 |
| 9 | Escribe el mensaje | leer: poner la primera sílaba de una palabra con su dibujo al lado | leer dos palabras sin dibujo y poner sus signos en orden |
| 10 | El código secreto | — | leer: cada signo vale una sílaba; leer la palabra y elegir su dibujo |
| 11 | La pirámide de bloques | sumar: el bloque de arriba vale los dos de abajo, hasta 10 | sumar o restar: el bloque que falta en una pirámide de números, hasta 20 |

- Las palabras van en mayúsculas y nombran cosas del mundo: a los 5-6 años, de dos sílabas y junto a su dibujo (CASA, MANO, OJO); a los 7-8, de hasta tres y sin dibujo (ESTRELLA).
- Se lee el contenido, nunca la consigna: lo que hay que hacer se entiende por el dibujo, el pictograma y Lalo.
- La pista enseña el dibujo de la palabra o las cosas que se cuentan.
- También pueden salir en el repaso del nivel 12 y en las preguntas del castillo. Los retos del recorrido no llevan letras ni operaciones.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de Egipto: el erizo y la abeja de los primeros mundos no salen.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Cría de cocodrilo | `nile-croc` | 1 | patrulla | Pasea despacio pegada al suelo, de un lado a otro; se salta. |
| Martín pescador | `pied-kingfisher` | 2 | fila en ondas, de uno | Vuela solo, sube y baja; se pasa por debajo cuando sube. |
| Escarabajo | `scarab` | 3 | patrulla | Empuja su bola de un lado a otro, despacio, y se da la vuelta al llegar al final. |
| Cobra | `cobra` | 5 | asoma | Sale de un cesto siempre en el mismo sitio; antes, el cesto tiembla. |
| Remolino de arena | `dust-devil` | 7 | patrulla con parada | Avanza girando y cada poco se para y se encoge: entonces se salta. |
| Milano | `nile-kite` | 10 | picado | Espera en lo alto; su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. Se pasa mientras espera. |

## Selector y desbloqueo

El botón del mundo lleva una pirámide con la punta dorada. Se abre al terminar el nivel 12 de la prehistoria (`gate: { after: { world: 'prehistoria', level: 12 } }`, sin `openAge`). Mientras se construye lleva `devOnly: true`.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 5 años usa la leyenda o elige el dibujo que más le gusta? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La voz grabada: todo se explica con dibujos, animación y Lalo.
- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
