# Mundo 9: El cuaderno del inventor

Aprobado por Rafael el 24 de diciembre de 2026, con su [boceto](https://claude.ai/artifact/3qBqqKMcSXbT47et3PuTVd). Desarrolla el mundo 9 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-9-renacimiento/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 9. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

El viento se ha llevado las 12 páginas del **cuaderno del inventor**. Rufo las busca por una ciudad de talleres, cúpulas y puentes. Aquí el niño aprende a **mirar y representar** como un artista: mezclar colores, completar un reflejo y reconocer una cosa vista desde otro lado.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **planear con alas de tela**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** El pintor abre la puerta de su taller. Una ráfaga vacía el cuaderno de la inventora y las páginas vuelan sobre los tejados.

**Meta en el mapa.** Cuaderno de 12 dibujos: cada nivel terminado devuelve un dibujo al cuaderno.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Vuelve la última página y el cuaderno se cierra con su cinta.
2. La inventora lo abre por el final: hay un engranaje dibujado.
3. El engranaje empieza a girar en el papel, se levanta de la página y mueve otro, y otro más, hasta un gran reloj parado. Así se abre el mundo 10, los inventos.

Si el mundo 10 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino baja de las colinas y cruza la ciudad: colinas de cipreses, camino de carros, puerta de la ciudad, mercado de colores, talleres, canal, puente de casas, jardín de setos, plaza de estatuas, tejados, andamios y cúpula; después, el taller de la inventora, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: cuaderno de 12 dibujos. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 de los caballeros, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.
- **Cuentas y lectura en la bandera**: desde el mundo 4 pueden incluir sumas, restas y preguntas para niños que empiezan a leer; desde el mundo 8, multiplicaciones, divisiones y preguntas para niños que saben leer.

Del documento y del boceto, aprobadas con ellos:

- **Nombre**: «El cuaderno del inventor».
- **Personajes y obras propias**: ni personas reales ni cuadros famosos, tampoco imitados.
- **Cada color lleva su trama**, para no depender solo del color: puntos el amarillo, rayas el azul, rombos el rojo y liso el blanco. La trama de una mezcla suma las de sus dos colores.
- **Las mezclas son las de la pintura**: amarillo y azul dan verde; rojo y amarillo, naranja; rojo y azul, morado; con blanco, más claro.
- **La cúpula** es verde cobre con nervios claros, para no imitar ninguna real.
- **Las cinco paradas del castillo**: reto A, pregunta, reto B, pregunta y reto C.
- **Qué pruebas llevan cuentas o lectura**: la tabla de «Calcular y leer».

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (2 de enero de 2027), que Rafael puede cambiar:

- **Poder: el pincel mágico** (`paint`). El rival que toca Rufo se queda pintado, quieto y con su marco, como un cuadro, y ya no molesta en lo que queda de nivel. Mientras dura, los rivales no le quitan galletas.
- **Amigos**, del nivel 1 al 12: alondra, buey, galgo, pavo real, hurón, sapo, vencejo, jilguero, jirafa, gorrión, cobaya y elefante.
- **Bocetos en caballetes** en los 12 niveles: dibujos a tinta que se pintan de color al pasar Rufo. Solo se ven: no dan galletas ni cortan el paso.
- **Alas en los niveles 5, 8, 10, 11 y 12.** De los fosos anchos del tramo sale aire caliente que sube a Rufo si planea, y las páginas que coge vuelan detrás de él hechas pájaros de papel. No dan galletas.
- **El principio se ve en el nivel 1**: al pasar Rufo, el pintor abre la puerta y las páginas salen volando.
- **El puente del espejo** se enseña en un cuadro con su espejo, encima del camino, y el puente de verdad se levanta después.
- **El orden de «Cerca y lejos»** cambia de una pregunta a otra con 5-6 años: de cerca a lejos o al revés. Lo dice el cartel.
- **Las palabras de «El retrato»** con 5-6 años son gestos (risa, susto, enfado) o partes de la cara (boca, nariz, ojo).
- **La frase de «¿Quién lo ve así?»** se responde con escenas: la veo desde arriba, desde abajo, de lejos o no la veo.
- **Hasta 165 s con calma** desde el nivel 9, con cinco retos.

## Dirección de arte

- **Paleta y luz**: ocres, terracota, verde salvia y azul de cielo italiano, con luz dorada.
- **Dibujos del cuaderno**: tinta marrón sobre papel crema, a mano alzada.
- **Personajes**: la inventora, el pintor viajero y sus aprendices, con ropa de trabajo y proporciones reales.
- **Sonido**: pincel, madera, campanas, viento en las telas y laúd.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: planear con alas de tela

- En algunos tramos Rufo se pone unas alas de tela al pasar por un perchero. Si mantiene pulsado el salto mientras cae, planea despacio.
- El tramo acaba en otro perchero, donde las deja. Fuera de él, mantener el salto hace lo de siempre.
- Sirve para cruzar huecos anchos y llegar a las páginas altas, subido por el aire caliente que sale de ellos. Al soltar, cae como siempre.
- Es un dato del recorrido: una lista `alas` con el inicio y el final de cada tramo.
- **Riesgo**: un niño de 3 o 4 años puede no mantener el botón: en su franja los huecos del tramo llevan debajo un toldo que lo devuelve arriba.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. El taller de pintura

Una puerta de taller con un cuadro de muestra, una paleta con pintura y un hueco en ella; los bloques llevan botes de color con su trama. Usa la pieza de la puerta (`pared`). Tipo en los datos: `paint-studio`.

- 3-4 años: el mismo color que el cuadro, entre dos botes.
- 5-6 años: el color que, mezclado con el de la paleta, da el del cuadro, entre tres.
- 7-8 años: el bote que aclara, oscurece o cambia el color hasta el del cuadro, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | Los colores se mezclan, el cuadro se completa y la puerta se abre. |
| 1.er fallo | La mezcla sale de otro color, se ve junto al cuadro y se limpia. |
| 2.º fallo | La paleta enseña los dos colores que hacen el del cuadro, uno detrás de otro. |
| 3.er fallo | Lalo señala el bloque: el bote correcto se vuelca solo. |

### B. El puente del espejo

Un puente adornado del que solo existe la mitad, con un espejo en el centro; los bloques llevan mitades. Usa la pieza del hueco (`hueco`). Tipo en los datos: `mirror-bridge`.

- 3-4 años: la otra mitad de un dibujo sencillo, entre dos.
- 5-6 años: la mitad con los detalles en su sitio, entre tres.
- 7-8 años: la mitad que se refleja en el agua, de arriba abajo, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | La mitad se despliega como un reflejo y cierra el puente. |
| 1.er fallo | La mitad se coloca, un detalle no coincide y se retira. |
| 2.º fallo | Una línea de luz une cada detalle con su reflejo. |
| 3.er fallo | Lalo señala el bloque: la mitad correcta se despliega sola. |

### C. La máquina voladora

Un plano desplegado en un atril y, en los bloques, tres máquinas a escala, de las que una es la del plano. Usa la pieza del transporte (`transporte`). Tipo en los datos: `flying-machine`.

- 3-4 años: la máquina con la misma silueta, entre dos.
- 5-6 años: la máquina que, vista de lado, es la del plano, entre tres. En los bloques se ven en diagonal.
- 7-8 años: la máquina que, vista desde arriba, es la del plano, entre tres. Se reconoce por la cola: redonda, en punta o partida.

| Momento | Qué pasa |
|---|---|
| Acierta | La máquina crece, despliega las alas y cruza el canal con Rufo. |
| 1.er fallo | La máquina se pone junto al plano, la parte distinta se ilumina y vuelve. |
| 2.º fallo | La máquina del plano gira despacio y se ve de frente, de lado y desde arriba. |
| 3.er fallo | Lalo señala el bloque: la máquina correcta despega sola. |

### D. Los lienzos

Un patio inundado y un pedestal con un objeto de muestra. Los lienzos asoman de pie sobre el agua: se pisa el borde de arriba del marco y el dibujo se ve de frente. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `canvases`.

- 3-4 años: pisar los lienzos con el mismo objeto.
- 5-6 años: pisar los lienzos con el mismo objeto, aunque se vea más cerca o más lejos.
- 7-8 años: pisar los lienzos con el mismo objeto visto por delante, por detrás o de lado.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada lienzo bueno se pinta de color al pisarlo. |
| 1.er fallo | El objeto del pedestal se ilumina y gira una vez. |
| 2.º fallo | Los lienzos buenos brillan de uno en uno. |
| 3.er fallo | Lalo vuela sobre el camino bueno: los lienzos malos se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma, y hasta 165 s desde el 9.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Colinas de cipreses | `colinas-cipreses` | A ×3 | Mezcla los colores | Reto A con demostración; aparece: lagartija |
| 2 | Camino entre campos | `camino-carros` | A ×3 | Claro y oscuro | Primeros escalones; aparece: tornillo volador |
| 3 | Puerta de la ciudad | `puerta-ciudad` | A ×3 | El reflejo | Aparece: palomas |
| 4 | Mercado de colores y telas | `mercado-colores` | A ×2, B ×2 | Cerca y lejos | Reto B con demostración; primeros fosos |
| 5 | Calle de los talleres | `talleres` | B ×4 | Desde la torre | Primer tramo con alas; aparece: bote de pintura |
| 6 | Canal con reflejos | `canal` | A ×2, B ×2 | La sombra del modelo | — |
| 7 | Puente con casas, de noche | `puente-casas` | A ×2, C ×2 | El retrato | Reto C con demostración; aparece: león mecánico |
| 8 | Jardín de setos | `jardin-setos` | B ×2, C ×2 | La trama | — |
| 9 | Plaza de las estatuas | `plaza-estatuas` | A, B, C ×2, D | El plano | Reto D con demostración |
| 10 | Tejados con palomares | `tejados` | B ×2, C ×2, D | ¿Quién lo ve así? | Aparece: gato de los tejados |
| 11 | Andamios de la cúpula | `andamios` | A, B, C, D ×2 | Encuentra el cambio | Los fosos más largos |
| 12 | Cúpula al atardecer | `cupula` | A, B, C ×2, D | Repaso del taller | Termina en la bandera, como todos |
| Castillo | El taller de la inventora: un taller bajo la cúpula, lleno de máquinas a medio hacer | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del ala |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 3 | 4 | 5 | 6 | 6 | 7 | 8 | 9 | 10 | 11 | 11 | 12 |
| Fosos | 0 | 0 | 0 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 5 | 6 |

- **Fosos** de una baldosa hasta el nivel 5 y anchos desde el 6. En el 5 solo es ancho el que se cruza planeando.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale el gato de los tejados.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | Botes de colores muy distintos | Botes de colores vecinos, como naranja y rojo |
| B | Las mitades malas tienen otra forma | Las mitades malas solo cambian un detalle de sitio |
| C | Máquinas de siluetas muy distintas | Máquinas que solo cambian en las alas o en la cola |
| D | Los lienzos malos llevan objetos muy distintos | Los lienzos malos llevan objetos parecidos |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | Mezcla los colores | `mix-colors` | el mismo color | qué sale de dos colores | qué dos colores hacen este |
| 2 | Claro y oscuro | `light-dark` | el más claro | ordenar 3 tonos | ordenar 5 tonos |
| 3 | El reflejo | `art-mirror` | la otra mitad | la mitad con detalles | el reflejo en el agua |
| 4 | Cerca y lejos | `near-far` | cuál está más cerca | ordenar 3 por cercanía | qué se ve al alejarse |
| 5 | Desde la torre | `top-view` | la misma silueta | cómo se ve desde arriba | desde arriba, una escena de 3 cosas |
| 6 | La sombra del modelo | `shadow-artist` | la sombra igual | la sombra con la luz del otro lado | qué luz hace esta sombra |
| 7 | El retrato | `half-face` | qué le falta a la cara | qué expresión sigue | el retrato visto de lado |
| 8 | La trama | `pattern-tiles` | la misma trama | la trama que sigue | la trama girada |
| 9 | El plano | `blueprint` | la pieza del plano | dónde va la pieza | qué máquina sale del plano |
| 10 | ¿Quién lo ve así? | `who-sees` | qué ve Rufo | qué ve Lalo desde arriba | quién hizo cada dibujo, entre tres puntos de vista |
| 11 | Encuentra el cambio | `spot-difference` | un cambio grande | dos cambios | tres cambios pequeños |
| 12 | Repaso del taller | `workshop-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Calcular y leer

Desde el mundo 8, las pruebas de la bandera pueden incluir multiplicaciones, divisiones y preguntas para niños que saben leer, además de las sumas, las restas y las primeras palabras, que se permiten desde el mundo 4 (Rafael, 24 de diciembre de 2026). Aquí salen de lo que enseña la prueba: contar una mitad y su reflejo, ver un huerto desde arriba o leer quién hizo un dibujo.

En las pruebas y edades de la tabla, **la tercera pregunta** es de este tipo; las otras dos son las de siempre. Un nivel lleva cuentas o lectura, no las dos cosas. De 3 a 4 años no cambia nada.

| Nivel | Prueba | Qué lleva | 5-6 años | 7-8 años |
|---|---|---|---|---|
| 1 | Mezcla los colores | lectura | leer «verde» y elegir el color | leer «azul con amarillo» y elegir lo que sale |
| 3 | El reflejo | cuentas | cuántas ventanas hay en dos mitades de 3, contándolas | 2 × 6 ventanas |
| 4 | Cerca y lejos | lectura | — | leer «el pozo está más lejos» y elegir el cuadro |
| 5 | Desde la torre | cuentas | — | un huerto visto desde arriba: 3 × 4 árboles |
| 7 | El retrato | lectura | leer «susto» o «nariz» y elegir el dibujo | leer «con gorra y sin barba» y elegir el retrato |
| 8 | La trama | cuentas | — | azulejos en filas iguales: 12 ÷ 3 |
| 9 | El plano | cuentas | para cuántas máquinas hay ruedas, con 6 ruedas dibujadas y 2 por máquina | 8 ÷ 2 ruedas |
| 10 | ¿Quién lo ve así? | lectura | — | leer «la veo desde arriba» y elegir la escena |
| 11 | Encuentra el cambio | lectura | — | leer «ahora falta la bandera» y elegir el cuadro |

- **Cuentas**: siempre junto al dibujo de lo que se cuenta. De 5 a 6 años, grupos iguales y repartos exactos hasta 10, sin signos de multiplicar ni de dividir. De 7 a 8, multiplicar por 2, 3, 4, 5 y 10 y divisiones exactas de esas tablas, con signos.
- **Lectura**: de 5 a 6 años, una palabra suelta; de 7 a 8, una frase de cinco palabras como mucho. En minúscula y con cosas que ya han salido en dibujo en el mundo.
- **Se lee el contenido, nunca la consigna**: qué hay que hacer se sigue entendiendo con el dibujo y la demostración.
- **Pista**: enseña el dibujo de la palabra o de la frase, o cuenta las cosas grupo a grupo. Nadie se queda parado por no leer.
- «Claro y oscuro» y «La sombra del modelo» siguen sin cuentas ni lectura. En el repaso, solo la tercera pregunta puede llevarlas. Las dos preguntas del castillo siguen la misma regla: como mucho, la última.
- El recorrido, los retos y el mapa siguen sin nada que leer.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Lagartija | `lizard` | 1 | patrulla | Corre pegada al suelo de un lado a otro; se salta. |
| Tornillo volador | `air-screw` | 2 | fila en ondas | Un juguete de tela y madera que sube y baja girando; se pasa por debajo cuando sube. |
| Palomas | `pigeon` | 3 | fila en ondas | Vuelan en fila de dos o tres; se pasa por debajo cuando suben. |
| Bote de pintura | `paint-pot` | 5 | asoma | Salpica hacia arriba siempre en el mismo sitio; antes burbujea. |
| León mecánico | `clock-lion` | 7 | patrulla con parada | Camina con pasos de cuerda y cada poco se para a darse cuerda: entonces se salta. |
| Gato de los tejados | `roof-cat` | 10 | rueda | Se agacha y mueve la cola para avisar, y corre hasta el otro extremo: entonces se salta. |

## Selector y desbloqueo

El botón del mundo lleva un cuaderno con un ala dibujada. Se abre al terminar el nivel 12 de los caballeros (`gate: { after: { world: 'caballeros', level: 12 } }`), sin atajo por edad, también en las vistas previas.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 6 años sabe qué color falta o prueba los tres botes? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La voz en el recorrido: todo se explica con dibujos, animación y Lalo. En la bandera, Lalo lee la ayuda al tocarlo, como en los demás mundos.
- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
