# Mundo 4: La hoguera del clan

Aprobado por Rafael el 24 de diciembre de 2026. Versión visual, con el mapa, las escenas de los retos, los animales y el clan: <https://claude.ai/artifact/9yYnx6NSXskMZq9gBQ1Ehg>. Parte del plan de los mundos 4 a 12, aprobado por Rafael el mismo día (`docs/PLAN-MUNDOS.md`).

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 4. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

El bebé dinosaurio lleva a Rufo a una cueva con pinturas. Al otro lado es otra época: la edad de hielo. La hoguera de un clan se ha apagado con la ventisca, y la pintora de la cueva confía a Rufo una **brasa** guardada en un cuerno para que la lleve hasta el hogar. Aquí el niño aprende a **comparar y medir**: qué es más largo, más alto, más pesado o dónde cabe más, y que se puede medir con las manos y con los pasos, como hacían ellos.

- 12 niveles y un castillo, que es una parada propia del mapa después del nivel 12 (igual que en los mundos 1 a 3).
- 4 retos en el recorrido: tres con el gesto de siempre (golpear un bloque desde abajo) y uno de saltar.
- **Cuevas a oscuras** como novedad de juego: la brasa ilumina lo que Rufo tiene cerca.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

Cruzar la cueva es un salto en el tiempo. Los dinosaurios se quedan al otro lado y no aparecen en este mundo, porque nunca convivieron con las personas. Los mamuts, sí.

## Cómo empieza y cómo acaba

| Mundo | Meta que se ve | Cómo empieza | Cómo acaba |
|---|---|---|---|
| 3. La isla de los dinosaurios | El huevo se pinta mancha a mancha | La barca llega a la playa negra y aparece el huevo | El huevo se abre en el nido y el bebé lleva a Rufo a una cueva con pinturas |
| 4. La hoguera del clan | Las 12 piedras del hogar se encienden | La cueva de las pinturas y la brasa | La hoguera ilumina el último dibujo: un sol y tres triángulos, las pirámides |
| 5. Los egipcios | Una pirámide de 12 bloques | El Nilo y la punta dorada | Un barco de trigo zarpa hacia Roma |

El final del mundo 3 se queda hoy en la eclosión. Al abrir este mundo se le añade la escena de la cueva (paso 3 de su final en `docs/MUNDO-3.md`).

## El mapa

Tan ancho como los de los otros mundos y también se desplaza. El camino va de la cueva al campamento: cueva de las pinturas, tundra, bosque de abedules, río helado, pradera de los mamuts, abrigo de roca de noche, ventisca, glaciar, cueva de hielo, cantera de sílex, desfiladero y campamento del clan; después, el gran hogar. El juego no muestra esos nombres.

Arriba hay un **hogar de 12 piedras** en círculo, que hace el papel de los gajos y de las manchas: cada nivel terminado enciende una piedra con el color de la brasa. En el centro, la leña espera apagada hasta el final.

## Decisiones

Respuestas de Rafael:

- **La prehistoria** como mundo 4, después de los dinosaurios.
- **Comparar y medir** como tema.
- **Desbloqueo sin atajo por edad**: se abre al completar el nivel 12 de la isla, para todas las edades.
- **Aspecto menos infantil**, para que no se vea de pequeños a ojos de un niño de 7 u 8 años (lo pidió para la isla y vale aquí).

Aprobadas con este documento (se ajustan si la prueba con niños dice otra cosa):

- **Nombre**: «La hoguera del clan».
- **La brasa** como meta, y la hoguera encendida como final.
- **12 niveles** con su bandera y el castillo como parada propia después del nivel 12.
- **Mismo motor que el río y la isla**: los retos cortan el paso, nunca atascan (al tercer fallo, Lalo lo resuelve) y fallar no quita galletas. Solo el pinchazo cuesta una.
- **Los retos no se pueden saltar**: paredes con cuerpo y huecos de 4,5 baldosas, como en los mundos 2 y 3.
- **Siguen los bloques «?»** con galletas y fresa entre reto y reto, y la **demostración de Lalo** la primera vez que aparece cada reto.
- **De 3 a 5 retos por nivel** y niveles de 90 a 150 s.
- **La brasa no quema ni se apaga**: viaja dentro del cuerno, nadie la toca con la mano y no se puede perder. Es una luz, no un contador.
- **Sin caza**: el clan recoge bayas, talla, pinta y viaja con los animales. No se ven armas contra animales ni animales heridos.
- **Las grietas de hielo son otro dibujo de los fosos de pinchos**: con el mismo «¡uy!», rebote y una galleta menos.
- **Oscuridad sin sustos**: la cueva nunca está negra del todo, siempre se ve el camino, y ningún enemigo aparece de golpe desde lo oscuro.
- **Dibujos propios**, planos y sin contornos negros, sin parecerse a los de ninguna película ni serie, anotados en `public/assets/LICENSES.md`. Las pinturas de la cueva son nuevas, no copias de las de una cueva real.

## Dirección de arte

El mundo 4 sigue el estilo documental de la isla: anatomía real, sombreado plano en tres tonos y sin sonrisas en los animales. Cambia la luz.

- **Paleta y luz**: azules de hielo y gris pizarra, con un sol bajo que tiñe la nieve de melocotón. El naranja se reserva para la brasa, las hogueras y lo que se puede tocar, así que siempre guía la vista.
- **Pinturas rupestres**: los dibujos de los retos y de los carteles son de ocre rojo, ocre amarillo y carbón sobre piedra. Manos en negativo, líneas y animales de perfil.
- **Bloques de piedra con una banda de ocre**: son los que se golpean en este mundo.
- **Mamut**: cúpula alta en la cabeza, lomo que cae hacia atrás, pelo largo en flecos y colmillos curvos. Ojo pequeño y oscuro.
- **El clan**: personas de proporciones reales, con pieles cosidas, capuchas y collares de hueso. Pieles morenas y pelo oscuro, caras tranquilas con pocos rasgos. La pintora es quien guía; hay también una niña de unos 7 años.
- **Sonido**: viento, crujidos de hielo, golpes de piedra y de madera, pasos en la nieve y el chisporroteo de la brasa. Todo sintetizado, como el resto del audio.

## Las cuevas a oscuras

Es la novedad de juego del mundo. En los niveles 1, 6 y 9 el escenario está en penumbra, y el cuerno con la brasa dibuja un círculo de luz cálida alrededor de Rufo.

- **Cuánto se ve**: fuera del círculo todo sigue a la vista, en azul oscuro. El círculo cubre unas 4 baldosas a cada lado.
- **Qué se ilumina siempre**: los retos, los bloques, los fosos y los enemigos tienen su propia luz o un borde claro, así que nunca se juega a ciegas.
- **Antorchas**: al pasar junto a una antorcha apagada, se enciende sola y ese tramo se queda iluminado. Las pinturas de la pared aparecen al acercarse, con una nota.
- **Cómo se guarda**: es un dato del recorrido en JSON (`penumbra: true` o, con antorchas y pinturas, `penumbra: { antorchas: [{ x }], pinturas: [{ x }] }`), de modo que el motor no pregunta en qué mundo está.
- **Rendimiento**: una sola imagen de sombra con el hueco de luz, dibujada una vez y movida con Rufo. No se redibuja nada por fotograma. Se mide con el presupuesto de `openspec/specs/performance`.

## Qué se aprende

Ya hay pruebas de comparar en el mundo 1 (De pequeño a grande, La balanza): sus generadores (`order.ts`, `balance.ts`) sirven de base y aquí se llevan más lejos.

| Concepto | Qué entiende el niño | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|
| Largo y alto | Para comparar hay que empezar en el mismo sitio | muy distintos | parecidos | sin alinear; torcido o estirado mide lo mismo |
| Ordenar por tamaño | Cada cosa va entre una más pequeña y una más grande | 3, falta la última | 4, falta la de en medio | 5, faltan dos |
| Medir | Repetir la misma unidad, una detrás de otra, y contarla | 1 o 2 manos | hasta 5 manos | hasta 10; con pasos hacen falta menos que con manos |
| Cuánto cabe | Lo alto no siempre es lo que más lleva | lleno o vacío | más, menos, igual de lleno | recipientes de distinta forma |
| Peso y tiempo | Lo grande no siempre pesa más; las cosas duran más o menos | pesado o ligero | hundirse más o menos | ordenar 3 por peso o por duración |

## Los retos del recorrido

Los retos A, B y C se resuelven golpeando bloques desde abajo, y cada uno reutiliza una pieza del motor. El D se resuelve saltando.

### A. El tronco del barranco

Un barranco corta el camino. Un cartel de piedra muestra su ancho con una línea de ocre entre dos marcas. Cada bloque lleva dibujado un tronco, a la misma escala que el cartel. El niño golpea el que mide justo eso: el tronco rueda, cae y encaja en las dos muescas. Usa la pieza del hueco del puente.

- 3-4 años: dos bloques, un tronco corto y uno largo. 5-6 años: tres largos parecidos. 7-8 años: el cartel dice cuántas manos mide el barranco y los troncos no están alineados.

| Momento | Qué pasa |
|---|---|
| Acierta | El tronco encaja con un golpe de madera, suelta la nieve y se puede cruzar. |
| 1.er fallo | El tronco corto cae al fondo, o el largo choca con la pared, y vuelve rodando a su bloque. |
| 2.º fallo | Una mano de ocre recorre el barranco y deja una huella por cada palmo; después recorre los troncos. |
| 3.er fallo | Lalo señala el bloque correcto y el tronco se coloca solo. |

### B. La puerta de las manos

Una losa cierra el paso a un abrigo de roca. En ella hay una fila de manos pintadas, de pequeña a grande, con un hueco. El niño golpea el bloque con la mano que va en el hueco; la mano se estampa en la losa y la losa se aparta. Usa la pieza de la compuerta y la puerta de la cueva.

- 3-4 años: tres manos, falta la más grande. 5-6 años: cuatro manos, falta una de en medio. 7-8 años: cinco manos y dos huecos, que se llenan de izquierda a derecha.

| Momento | Qué pasa |
|---|---|
| Acierta | La mano se estampa con un soplo de ocre, la fila se enciende como una escalera de notas y la losa se aparta. |
| 1.er fallo | La mano se posa en el hueco, se ve que sobresale o se queda corta y vuelve a su bloque. |
| 2.º fallo | Una línea une las puntas de los dedos y dibuja la escalera, con su escalón vacío. |
| 3.er fallo | Lalo señala el bloque y la mano se coloca sola. |

En la franja de 7-8 años, cada hueco cuenta sus fallos por separado.

### C. El mamut

Un mamut espera junto a un río con placas de hielo para llevar a Rufo a la otra orilla. Tiene delante un cesto con una marca de ocre. Cada bloque lleva un cesto con más o menos hierba, y el niño golpea el que llega justo a la marca. El mamut come, dobla la pata para que Rufo suba y cruza despacio. Usa la plataforma que se mueve de la barca y del braquiosaurio.

- 3-4 años: uno lleno y otro vacío o, más adelante, hasta la mitad. 5-6 años: tres cestos iguales con distinta cantidad. 7-8 años: cestos altos y estrechos o bajos y anchos; junto a cada uno se ve cuántos puñados lleva.

| Momento | Qué pasa |
|---|---|
| Acierta | El mamut enrolla la trompa en el cesto, come, dobla la pata y cruza el río. |
| 1.er fallo | La hierba cae en el cesto del mamut y se queda por debajo o por encima de la marca; resopla y la devuelve. |
| 2.º fallo | La marca de ocre se alarga hasta los tres bloques, para comparar a la misma altura. De 7 a 8 años, con cestos de distinta forma, se cuentan los puñados uno a uno. |
| 3.er fallo | Lalo señala el bloque y el cesto se llena solo. |

### D. Las placas de hielo

Un lago helado se ha roto en placas. Una piedra pintada muestra una huella. Las placas más grandes que la huella aguantan; las más pequeñas se hunden despacio y Rufo rebota con suavidad a la anterior, sin pinchazo ni galleta menos. Siempre hay un camino de placas buenas que se puede saltar. Usa la pieza de las piedras del géiser.

- 3-4 años: placas muy grandes o muy pequeñas. 5-6 años: la diferencia es menor. 7-8 años: dos huellas, y valen las placas más grandes que una y más pequeñas que la otra; en la piedra, una placa pintada entre las dos lo recuerda. Encima de la que es demasiado grande, que no se podría saltar, hay una buena en lo alto de una columna de hielo.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada placa buena suena al pisarla y, al llegar a la orilla, un reno se sacude la nieve. |
| 1.er fallo | La placa se hunde despacio con un crujido, Rufo vuelve a la anterior y la huella de la piedra se ilumina. |
| 2.º fallo | La huella aparece un momento dibujada sobre cada placa, para ver en cuáles cabe. Si hay dos, una detrás de otra. |
| 3.er fallo | Lalo vuela sobre las placas buenas y las otras se hunden solas: solo queda el camino bueno. |

Las placas pequeñas miden al menos una baldosa y media, para que fallar sea por elegir mal y no por no acertar con el salto.

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Una prueba de la bandera por nivel, siempre la misma en cada nivel, con 3 preguntas. Las notas de la columna de retos describen la franja de 5-6 años. El castillo no es un nivel: es la parada siguiente del mapa.

| Nivel | Ambiente | Retos del recorrido | Prueba de la bandera | Novedad |
|---|---|---|---|---|
| 1 | Cueva de las pinturas, en penumbra | A ×3 (largos muy distintos) | ¿Quién cabe en la cueva? | La pintora entrega la brasa; penumbra y reto A con demostración; aparece el rinoceronte lanudo |
| 2 | Tundra al amanecer | A ×3 | El bastón más largo | Primeros escalones de roca; aparece el cuervo |
| 3 | Bosque de abedules nevado | A ×3 (largos parecidos) | ¿De quién es la huella? | Aparecen los carámbanos |
| 4 | Río helado | A ×2, B ×2 | ¿Cuántas manos mide? | Reto B con demostración; primeras grietas de hielo |
| 5 | Pradera de los mamuts | B ×4 | La fila de las herramientas | Plataformas flotantes (lajas de piedra); aparecen los murciélagos al borde de una cueva |
| 6 | Abrigo de roca, de noche, en penumbra | A ×2, B ×2 | ¿Quién es más alto? | Antorchas que se encienden al pasar |
| 7 | Ventisca suave | C ×2, A ×2 | ¿Dónde cabe más? | Reto C con demostración; aparece el dientes de sable |
| 8 | Glaciar | B ×2, C ×2 | La balsa que se hunde | Escalones de hielo azul |
| 9 | Cueva de hielo, en penumbra | A, B, C ×2, D | La cuerda estirada y la cuerda enrollada | Reto D con demostración |
| 10 | Cantera de sílex | B ×2, C ×2, D | ¿Qué dura más? | — |
| 11 | Desfiladero con aurora | A, B, C, D ×2 | El camino más corto | Las grietas de hielo más largas |
| 12 | Campamento del clan, al atardecer | A, B, C ×2, D | Repaso del clan: una pregunta de tres pruebas anteriores | El clan espera al fondo junto al hogar apagado; termina en la bandera, como todos |
| Castillo | El gran hogar | — | Parada propia tras el nivel 12: 5 retos y medalla | Final del mundo |

## Las pruebas de la bandera

Once tipos nuevos (niveles 1 a 11) y el repaso del nivel 12, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`) y generadores con semilla en `src/learning/quiz/`.

| Nivel | Prueba | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|
| 1 | ¿Quién cabe en la cueva? | un animal grande y uno pequeño | tres animales y una entrada | el más grande de los que caben |
| 2 | El bastón más largo | dos, alineados | tres, alineados | tres, sin alinear |
| 3 | ¿De quién es la huella? | grande o pequeña | tres tamaños | por tamaño, con dos huellas de la misma forma |
| 4 | ¿Cuántas manos mide? | 1 o 2 manos | hasta 5 | hasta 10, con la fila de manos sin terminar |
| 5 | La fila de las herramientas | ¿cuál es la más grande? | ¿cuál va en el hueco? | ¿cuál está fuera de sitio? |
| 6 | ¿Quién es más alto? | dos, en el mismo suelo | tres, en el mismo suelo | subidos a piedras distintas |
| 7 | ¿Dónde cabe más? | lleno o vacío | el mismo cesto, distinta cantidad | cestos de distinta forma, medidos con cuencos |
| 8 | La balsa que se hunde | ¿cuál lleva más peso? | tres balsas | ordenar por peso; el bulto grande puede ser el ligero |
| 9 | La cuerda estirada y la enrollada | la cuerda más larga, las dos estiradas | la misma cuerda antes y después de enrollarla | contar tramos para saber cuál es más larga |
| 10 | ¿Qué dura más? | un salto o una noche | la hoguera con más leña | ordenar 3 cosas por lo que duran |
| 11 | El camino más corto | dos caminos, uno recto | tres caminos | contar pasos en cada camino |
| 12 | Repaso del clan | una pregunta de tres pruebas anteriores | ídem | ídem |

### Cuentas y primeras palabras

Rafael decidió el 24 de diciembre de 2026 que, a partir del mundo 4, estas pruebas puedan incluir sumas, restas y pruebas para niños que empiezan a leer. En seis de ellas, la tercera pregunta es distinta para los de 5 a 8 años; las otras dos siguen como en la tabla, y para los de 3 y 4 años no cambia nada. Las reglas comunes están en «Cuentas y lectura en la bandera» de `docs/PLAN-MUNDOS.md`.

| Nivel | Prueba | Qué practica | 5-6 años | 7-8 años |
|---|---|---|---|---|
| 2 | El bastón más largo | Leer | LARGO con su dibujo: tocar el más largo | LARGO o CORTO, sin dibujo: tocar el que dice |
| 3 | ¿De quién es la huella? | Leer | la huella y el animal: tocar su nombre, MAMUT o RENO | solo la huella: tocar el nombre entre MAMUT, RENO y LIEBRE |
| 4 | ¿Cuántas manos mide? | Sumar | dos palos juntos, 3 + 2 manos, hasta 5 | dos palos juntos, 6 + 3 manos, hasta 10 |
| 9 | La cuerda estirada y la enrollada | Restar | se cortan tramos que se ven: 5 − 2, hasta 5 | 9 − 4, hasta 10 |
| 10 | ¿Qué dura más? | Leer | SALTO y NOCHE con su dibujo: tocar lo que dura más | SALTO, NOCHE e INVIERNO, sin dibujo: tocar lo que dura más |
| 11 | El camino más corto | Sumar | un camino en dos partes, 2 + 3 pasos, hasta 5 | dos caminos en dos partes, 3 + 4 y 2 + 6: tocar el más corto, hasta 10 |

Al fallar, la pista enseña el dibujo de la palabra, o las manos, los tramos y los pasos para contarlos. En el repaso y en el castillo, como mucho la última pregunta es de este tipo.

## Estrellas

Como en todos los mundos (`estrellas-por-objetivos`, detalle en `docs/PROPUESTA.md`): 1 estrella por llegar a la bandera con al menos el 50 % de las galletas de la fase, otra por acertar al menos 1 de las 3 preguntas de la prueba, y las 3 con el 80 % de las galletas y las 3 preguntas. Con 0 se repite la fase. Acertar los retos a la primera no da estrellas.

## La dificultad sube de nivel en nivel

Cada nivel tiene más peligros que el anterior, y al menos tantos rivales como el mismo nivel de la isla. Además, los rivales más difíciles de esquivar llegan más tarde: primero los que solo pasean o vuelan, después los que caen, los que van en fila y los que cambian de ritmo.

| Nivel | Rivales | Grietas | De ellas, anchas | Rival nuevo |
|---|---|---|---|---|
| 1 | 2 | 0 | 0 | Rinoceronte lanudo |
| 2 | 3 | 0 | 0 | Cuervo |
| 3 | 4 | 0 | 0 | Carámbano |
| 4 | 5 | 2 | 0 | — |
| 5 | 6 | 2 | 0 | Murciélagos |
| 6 | 7 | 3 | 0 | — |
| 7 | 8 | 3 | 1 | Dientes de sable |
| 8 | 8 | 4 | 3 | — |
| 9 | 9 | 4 | 3 | — |
| 10 | 10 | 4 | 3 | — |
| 11 | 10 | 5 | 5 | — |
| 12 | 11 | 6 | 4 | — |

Con 3-4 años salen como mucho cuatro rivales por nivel.

Cada reto se presenta solo y después se mezcla con los anteriores. También sube de grado: el 1 en el nivel que lo presenta, el 3 en los niveles 10 a 12 (las placas, en el 11 y el 12) y el 2 en los demás y en el castillo. Con más grado, las respuestas malas se parecen más a la buena. El número de bloques, las pistas y los límites de cada edad no cambian.

| Reto | Grado 1 | Grado 2 | Grado 3 |
|---|---|---|---|
| El tronco | Los otros, a dos manos o más del justo | Largos parecidos | A una mano del justo; con 3-4 años, a dos y siempre muy distintos |
| La puerta de las manos | Las manos que sobran son muy grandes o muy pequeñas | Mezcladas | Solo dos tamaños más o menos que la que falta |
| El mamut | Los otros cestos, a dos puñados o más de la marca; con 3-4 años, vacío | Cantidades mezcladas; con 3-4 años, un puñado | Los más cercanos a la marca; con 3-4 años, a la mitad |
| Las placas de hielo | Mucha diferencia con la huella | Como en «Los retos del recorrido» | Menos diferencia, siempre visible |

Siempre sobran tramos libres para repartir los rivales, y nunca hay uno junto a un reto.

## Final, castillo, enemigos y desbloqueo

### El hogar y el final

Se ve una vez por perfil, al volver al mapa después de terminar el nivel 12 por primera vez, y se salta tocando:

1. Se enciende la última piedra del hogar y Rufo entrega el cuerno a la pintora.
2. Ella deja la brasa entre la leña, prende la hoguera y el clan se acerca a calentarse, con el mamut al fondo.
3. La luz llega a la pared de roca y descubre un dibujo que nadie había visto: un sol y tres triángulos. Los triángulos brillan y se vuelven pirámides. Así se abre el mundo 5, Egipto.

Como los otros, es una animación de `src/game/story/`: se añade un tipo nuevo (`prehistoria-hearth`) a `WorldDef.finale`. Mientras el mundo 5 no exista, el final se queda en el paso 2.

### El castillo: el gran hogar

Una cabaña grande de pieles y huesos junto a la hoguera, con la pieza `world-castle`: 5 retos seguidos, uno de cada reto A, B y C y dos preguntas de las pruebas de la bandera de este mundo. Siempre da la **medalla de la mano**, que aparece en el botón de la hoguera del selector. Se abre al terminar el nivel 12, se puede volver a jugar y no da estrellas.

### Rinoceronte lanudo, cuervo, carámbanos, murciélagos y dientes de sable

Siguen las reglas de los demás enemigos: tocarlos es un pinchazo que resta una galleta del nivel y nunca baja de 0. Todos avisan antes y nunca se colocan junto a un reto.

- **Cría de rinoceronte lanudo** (desde el nivel 1): pasea de un lado a otro y se salta. Hace el papel del erizo, que aquí no sale.
- **Cuervo** (desde el nivel 2): vuela solo, sube y baja, y se pasa por debajo cuando sube. Hace el papel de la abeja, que aquí tampoco sale.
- **Carámbano** (desde el nivel 3): cuelga de una rama o del techo, siempre en el mismo sitio. Tiembla y suelta polvo de nieve, cae en vertical, se rompe en el suelo y vuelve a crecer. Se pasa mientras crece. Es el único movimiento nuevo, y sirve después para los meteoritos del mundo 11.
- **Murciélagos** (desde el nivel 5): vuelan en fila de dos o tres, en ondas regulares. Se pasa por debajo cuando suben. Es el movimiento de los pterosaurios.
- **Dientes de sable** (desde el nivel 7): camina por un tramo y cada pocos pasos se para a olfatear, con la boca cerrada. Mientras olfatea está quieto. Se le salta por encima parado, de frente o cuando se aleja: su dibujo es más bajo que Rufo para que se vea que se puede. Es el ritmo del tiranosaurio, sin rugido.

El mamut, el reno y el rinoceronte lanudo son amigos o pasean por el fondo.

### Selector y desbloqueo

El botón de la hoguera, el cuarto del selector, deja de temblar. Se abre al completar el nivel 12 de la isla, para todas las edades (`gate: { after: { world: 'isla', level: 12 } }`, sin `openAge`). Antes, tiembla con candado. Cada mundo guarda su propio progreso.

## Fuera de este mundo

- La voz grabada: todo se explica con dibujos, animación y Lalo.
- El mundo 5 (Egipto), más allá del final.
- Unidades de medida reales (centímetros, kilos, litros): se mide con manos, pasos y cuencos.
- La dificultad adaptativa invisible y el repaso de lo fallado.
- Cambiar los mundos 1 a 3, salvo la escena de la cueva que se añade al final de la isla.
- Sincronizar el progreso fuera del dispositivo.

## Plan con OpenSpec: de boceto a mundo jugable en doce pasos

El mundo estuvo oculto con `gate.devOnly: true` hasta el 1-1-2027; desde entonces se abre al superar el nivel 12 de la isla. Lo propio va en `src/game/worlds/prehistoria/` y `content/levels/prehistoria/`; lo que el motor necesita de nuevo (penumbra por nivel, enemigo que cae, final del hogar, piedras del mapa) entra como pieza común configurable desde los datos, sin preguntar en qué mundo está. Los retos, enemigos y pruebas se dan de alta en sus registros (`openspec/specs/world-isolation`). Cada cambio va en una rama `mundo4-<nombre del cambio>` nacida de `mundo4`, con su PR contra `mundo4`.

Ciclo de cada cambio: `openspec-explore` (si hay dudas) → `openspec-propose` → `openspec-apply-change` → `npm test`, `npm run build`, móvil a 844×390 y la medida de `openspec/specs/performance` en el nivel más cargado → `openspec-sync-specs` → `openspec-archive-change`.

| Paso | Cambio | Qué hace | Specs | Verificación | Estado |
|---|---|---|---|---|---|
| 0 | Documento de rumbo (no es un cambio de OpenSpec) | Este archivo y su boceto. | — | Revisión del texto. | Aprobado (PR #61) |
| 1 | `reto-tronco` | El reto A: generador de largos con semilla y franja de edad, el cartel con el ancho, y el tronco que rueda y encaja sobre la pieza del hueco. Crea el borrador del mundo `prehistoria` con `devOnly`. | `course-challenges`, `level-courses` | Pruebas del generador: siempre un solo tronco justo y diferencias visibles en cada franja. El barranco no se puede saltar sin tronco. Nivel 1 en borrador a 844×390. | Programado (PR #62) |
| ★ | Prueba con niños del reto A | ¿Un niño de 4 años entiende que el tronco del bloque es el que cae? ¿Compara con el cartel o prueba al azar? Lo que salga se ajusta antes de construir B, C y D. | — | Notas de la prueba. | Pendiente. Rafael pidió seguir con el reto B sin esperarla (27-12-2026) |
| 2 | `reto-manos` | El reto B: generador de filas por tamaño con uno o dos huecos, la mano que se estampa y la losa. | `course-challenges`, `level-courses` | Pruebas del generador por franja. La losa no se puede saltar. Revisión a 844×390. | Programado (PR #82) |
| 3 | `reto-mamut` | El reto C: generador de cestos y el mamut como plataforma que se mueve, reutilizando el braquiosaurio. | `course-challenges`, `platformer-level`, `game-audio` | Pruebas de los cestos: uno solo llega a la marca. Rufo no puede caerse del lomo en marcha. | Programado |
| 4 | `reto-placas-de-hielo` | El reto D sobre la pieza del géiser, con la regla de tamaño en lugar de la forma. | `course-challenges`, `platformer-level` | Pruebas del generador por franja. Siempre hay un camino de placas buenas que se puede saltar. | Programado |
| 5 | `cuevas-a-oscuras` (en paralelo con 1 a 4) | La penumbra como dato del recorrido, el círculo de luz de la brasa y las antorchas. | `platformer-level`, `level-courses`, `performance` | Nivel en penumbra dentro del presupuesto con la CPU frenada ×4. Captura a 844×390: todo reto, foso y enemigo se distingue fuera del círculo. | Programado |
| 6 | `enemigos-del-hielo` (en paralelo con 1 a 4) | Carámbano, murciélagos y dientes de sable, con su arte. | `level-enemies`; arte anotado en `LICENSES.md` | Pruebas de movimiento y de colocación. El carámbano nunca sale de su columna y su aviso se ve venir en el móvil. | Programado |
| 7 | `pruebas-bandera-prehistoria` (en paralelo con 1 a 4) | Once tipos de prueba nuevos, el repaso y su catálogo. TypeScript puro. | `flag-quiz` | Pruebas deterministas con semilla para cada prueba y franja. Cada prueba revisada en la pantalla de la bandera a 844×390. | Programadas las doce; falta probarlas con niños |
| 8 | `hogar-del-mapa` | Las 12 piedras, la animación de la piedra nueva y el final `hearth`. | `world-map`, `mascot-guide`, `child-profile` | Función pura de piedras encendidas según el progreso (0, una pendiente, 12). El final se ve una vez y se salta tocando. | Programado, con el mapa del valle y la cueva del final de la isla |
| 9 | `castillo-del-clan` | El gran hogar con la pieza `world-castle` y la medalla de la mano. | `world-castle`, `world-map` | Siempre da medalla y se ve en el selector. | Programado |
| 10 | `mundo-4-prehistoria` | El contenido: 12 ambientes, 12 recorridos en JSON, el mapa del valle, la escena de la cueva en el final de la isla, el desbloqueo y la apertura del mundo (se quita `devOnly`). | `level-courses`, `world-map`, `visual-style` | `validate.ts` y `duration.ts` pasan con los 12 niveles. La hoguera tiembla con candado hasta acabar la isla, también con 8 años. Presupuesto de `performance` medido en el nivel más largo y en uno en penumbra. Recorrido completo en el móvil. | Programados los paisajes y los 12 recorridos. También la música, las grietas de hielo y las lajas; falta escuchar la melodía y quitar `devOnly` |
| 11 | Prueba final con niños y ajustes | Diferencias de tamaño por edad, ritmo de los carámbanos y si la penumbra o el dientes de sable dan miedo a los de 3 y 4 años. Después, actualizar el estado en README y AGENTS.md y desplegar cuando se decida. | — | Notas de la prueba. | |

Para empezar cada paso: `openspec-propose` con el nombre del cambio y una frase como «sigue docs/MUNDO-4.md, sección A. El tronco del barranco», para que la propuesta parta de lo aprobado y no lo vuelva a inventar.
