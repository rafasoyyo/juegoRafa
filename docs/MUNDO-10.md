# Mundo 10: El gran reloj

Aprobado por Rafael el 24 de diciembre de 2026, con su [boceto](https://claude.ai/artifact/RUtb1wx6ysJFSiPGABmHjD). Desarrolla el mundo 10 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-10-inventos/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 10. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

El **gran reloj** de la ciudad se ha parado y, con él, los trenes y las fábricas. Rufo recupera las 12 horas de la esfera, una por nivel. Aquí el niño aprende **causa y efecto**: en una máquina cada pieza mueve a la siguiente, una luz se enciende si el camino está completo y cada cosa pasa a su hora.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **cintas y ruedas en marcha**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** Los engranajes del cuaderno llevan hasta una plaza con un reloj parado y sin números. La maquinista enseña a Rufo el tren quieto en la vía.

**Meta en el mapa.** Gran reloj de 12 horas: cada nivel terminado devuelve su hora a la esfera, de la una a las doce.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Vuelve la última hora y las agujas echan a andar.
2. Dan las doce: los trenes silban, las fábricas arrancan y se encienden las farolas.
3. La torre del reloj abre un taller escondido. Dentro está el primer cohete y, por el tejado abierto, cae una estrellita que apenas brilla. Así se abre el mundo 11, el universo.

Si el mundo 11 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino va del molino al taller: molino de agua, mina, vía del tren, estación, fábrica de telas, altos hornos de noche, canal con esclusas, puente de hierro, invernadero de cristal, central eléctrica, ciudad iluminada y taller del cohete; después, la torre del reloj, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: gran reloj de 12 horas. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 del Renacimiento, para todas las edades.
- **Leer y calcular en las pruebas de la bandera**: desde el mundo 8 pueden incluir multiplicaciones, divisiones y preguntas para quien sabe leer, además de sumas y restas.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.

Aprobadas con el boceto:

- **Nombre**: «El gran reloj».
- **Oficios, no inventores reales**: la maquinista, el relojero y la electricista.
- **Nadie trabaja en peligro**: no salen niños trabajando, humo negro ni accidentes. Las máquinas llevan sus partes móviles a la vista.
- **Las horas se leen en la esfera**, con agujas gruesas y el sol o la luna al lado. Solo horas en punto hasta los 6 años.
- **Agujas**: la corta es roja y la larga, azul, en todos los relojes del mundo.
- **El juguete de la fábrica**: una vagoneta de ruedas, caja, techo y chimenea, en ese orden.
- **Orden del castillo**: engranajes, pregunta, puente de la luz, pregunta y tren.
- **Engranajes a los 7-8 años**: una sola fila y dos flechas.
- **El jefe de estación** sale en el reto del tren, con uniforme y bandera.

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (2 de enero de 2027), que Rafael puede cambiar:

- **Poder: el electroimán** (`magnet`). Al pasar cerca de los bloques «?», se abren solos y las galletas vuelan hasta Rufo. No cambia el salto.
- **Amigos**, del nivel 1 al 12: hámster, poni, correcaminos, paloma, alpaca, chinchilla, ornitorrinco, canguro, tucán, colibrí, lémur y chimpancé.
- **Un reloj con campana en cada nivel**: si Rufo la toca saltando, las agujas van a la hora de ese nivel y da tantas campanadas como horas. No da galletas.
- **La maquinista** espera en el nivel 1 y enseña el gran reloj parado.
- **Cintas** en los niveles 5, 6, 9, 10, 11 y 12, y **ruedas** en el 8, 10, 11 y 12.
- **Hasta 165 s con calma** desde el nivel 9, como en los mundos 7 y 8.
- **Sin `devOnly`**: lleva candado hasta superar el nivel 12 del mundo 9, como pidió Rafael para el 7 y el 8. Si el juego se publica sin el mundo 9, el 10 se queda con candado.
- **La cinta de la fábrica monta dos juguetes**, una vagoneta o un barco, para que no se repita siempre el mismo.
- **Pruebas que se tocan en el dibujo**: en varias, la respuesta se toca dentro de la máquina o del balancín, no en tarjetas aparte.
- **Con 7-8 años**: en «qué se mueve» hay huecos donde el empujón se para, el circuito tiene tres cables que se cruzan y la tercera pregunta de causa y efecto une dos frases.
- **El toro de hierro** mide y corre lo justo (88 px por segundo) para saltarlo parado y de frente.

## Dirección de arte

- **Paleta y luz**: cobre, ladrillo, verde de hierro y vapor blanco, con luces cálidas al caer la tarde.
- **Máquinas**: piezas grandes, con dientes y remaches que se distinguen; lo que se mueve lleva un punto de color para ver el giro.
- **Personajes**: la maquinista, con gorra y pañuelo, el relojero y la electricista, con ropa de trabajo y proporciones reales.
- **Sonido**: engranajes, silbato, vapor, tictac y zumbido de luz.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: cintas y ruedas en marcha

- Una cinta transportadora lleva a Rufo despacio hacia un lado, más despacio de lo que corre: siempre puede ir en contra.
- Una rueda grande gira con plataformas colgadas, siempre planas, y sube a Rufo a los pisos altos.
- Las flechas pintadas en la cinta se mueven y dicen hacia dónde lleva. Ninguna cinta acaba en un foso.
- Es un dato del recorrido: las listas `cintas` y `ruedas`, con posición, tamaño y sentido.
- **Riesgo**: la plataforma de la rueda se mueve en curva: se reutiliza el arrastre de la barca en los dos ejes y se prueba a 60 y 120 Hz.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. Los engranajes

Una puerta de taller movida por una fila de engranajes a la que le falta uno; los bloques llevan ruedas dentadas. Usa la pieza de la puerta (`pared`). Tipo en los datos: `gears`.

- 3-4 años: la rueda que cabe en el hueco, entre una grande y una pequeña.
- 5-6 años: la rueda que toca a las dos vecinas, entre tres tamaños.
- 7-8 años: hacia dónde gira la última rueda de una fila de 2 a 4 engranajes, entre dos flechas.

| Momento | Qué pasa |
|---|---|
| Acierta | La fila gira entera, pieza a pieza, y la puerta sube. |
| 1.er fallo | La rueda no toca a la vecina o no cabe, la fila se atasca y la rueda vuelve. |
| 2.º fallo | Cada engranaje gira de uno en uno y enseña su sentido con una flecha. |
| 3.er fallo | Lalo señala el bloque: la rueda correcta se coloca sola. |

### B. El puente de la luz

Un puente que solo aparece cuando se enciende, con un circuito de una pila a una bombilla al que le falta un trozo; los bloques llevan trozos de cable. Usa la pieza del hueco (`hueco`). Tipo en los datos: `light-bridge`.

- 3-4 años: el trozo recto que cierra el camino, entre un trozo recto y uno roto.
- 5-6 años: el trozo recto o en curva que une los dos lados, entre tres.
- 7-8 años: el trozo que cierra el único camino que llega, con dos caminos y uno cortado, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | La corriente recorre el cable, la bombilla se enciende y el puente aparece firme. |
| 1.er fallo | La corriente llega al hueco, chisporrotea y vuelve a la pila. |
| 2.º fallo | Los dos extremos del hueco parpadean y se ve por dónde quiere seguir la luz. |
| 3.er fallo | Lalo señala el bloque: el trozo correcto se coloca solo. |

### C. El tren de vapor

Un tren parado en la estación y un cartel que dice cuándo sale; los bloques llevan relojes. Usa la pieza del transporte (`transporte`). Tipo en los datos: `steam-train`.

- 3-4 años: de día o de noche, entre dos relojes con sol o luna.
- 5-6 años: la hora en punto del cartel, entre tres relojes.
- 7-8 años: la hora en punto o y media del cartel, entre tres relojes.

| Momento | Qué pasa |
|---|---|
| Acierta | Suena el silbato y el tren cruza el viaducto con Rufo. |
| 1.er fallo | El reloj elegido se compara con el del cartel y el jefe de estación niega con la bandera. |
| 2.º fallo | La aguja corta y la larga del cartel se iluminan, una después de otra. |
| 3.er fallo | Lalo señala el bloque: el reloj correcto se cuelga solo. |

### D. La cinta de la fábrica

Un canal con placas que llevan piezas dibujadas y un panel con los pasos para montar un juguete. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `factory-belt`.

- 3-4 años: pisar las placas con la pieza que va primero.
- 5-6 años: pisar las piezas en el orden de los tres pasos.
- 7-8 años: pisar las piezas en el orden de los cuatro pasos.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada pieza buena se suma al juguete del panel. |
| 1.er fallo | El paso que tocaba se ilumina en el panel. |
| 2.º fallo | Las placas buenas brillan de una en una siguiendo los pasos. |
| 3.er fallo | Lalo vuela sobre el camino bueno: las placas malas se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma, y hasta 165 desde el 9.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Molino de agua | `molino-agua` | A ×3 | ¿Qué se mueve? | Reto A con demostración; aparece: ratón de cuerda |
| 2 | Mina con faroles | `mina` | A ×3 | La rueda que falta | Primeros escalones; aparece: polilla de farol |
| 3 | Vía del tren entre campos | `via-tren` | A ×3 | De día y de noche | Aparece: carretilla de vapor |
| 4 | Estación | `estacion` | A ×2, B ×2 | ¿Qué hora es? | Reto B con demostración; primeros fosos |
| 5 | Fábrica de telas | `fabrica-telas` | B ×4 | Antes y después | Primeras cintas; aparece: válvula |
| 6 | Altos hornos, de noche | `altos-hornos` | A ×2, B ×2 | ¿Se enciende? | — |
| 7 | Canal con esclusas | `esclusas` | A ×2, C ×2 | ¿Hacia dónde gira? | Reto C con demostración; aparece: martillo |
| 8 | Puente de hierro | `puente-hierro` | B ×2, C ×2 | El juguete a medias | Primera rueda con plataformas |
| 9 | Invernadero de cristal | `invernadero-cristal` | A, B, C ×2, D | ¿Por qué ha pasado? | Reto D con demostración |
| 10 | Central eléctrica | `central-electrica` | B ×2, C ×2, D | El tren que sale antes | Aparece: toro de vapor |
| 11 | Ciudad iluminada | `ciudad-iluminada` | A, B, C, D ×2 | La palanca | Los fosos más largos |
| 12 | Taller del cohete | `taller-cohete` | A, B, C ×2, D | Repaso del reloj | Termina en la bandera, como todos |
| Castillo | La torre del reloj: la maquinaria del gran reloj por dentro | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del engranaje |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 3 | 4 | 5 | 6 | 7 | 8 | 8 | 9 | 10 | 11 | 11 | 12 |
| Fosos | 0 | 0 | 0 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 6 |

- **Fosos** de una baldosa hasta el nivel 4 y anchos desde el 5.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale el toro de vapor.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | Ruedas de tamaños muy distintos; con 7-8 años, fila de 2 | Ruedas de tamaños vecinos; con 7-8 años, fila de 4 |
| B | Los trozos malos se ven rotos o muy cortos | Los trozos malos solo fallan en un extremo |
| C | Relojes con horas muy separadas | Relojes con horas seguidas |
| D | Las piezas malas son de otro juguete | Las piezas malas son del mismo juguete, pero de otro paso |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba. La tabla recoge lo que enseña cada una; debajo están las preguntas de leer y calcular que se añaden.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | ¿Qué se mueve? | `what-moves` | qué se mueve al empujar | qué pieza se mueve después | qué pieza se mueve la última |
| 2 | La rueda que falta | `gear-size` | la que cabe | la que toca a las dos | la que gira más deprisa |
| 3 | De día y de noche | `day-night` | de día o de noche | ordenar mañana, tarde y noche | ordenar 4 momentos del día |
| 4 | ¿Qué hora es? | `oclock` | el reloj igual | horas en punto | en punto y y media |
| 5 | Antes y después | `before-after` | qué pasa después | ordenar 3 viñetas | encontrar la que está fuera de sitio |
| 6 | ¿Se enciende? | `circuit` | el cable entero o roto | qué trozo falta | qué bombilla se enciende |
| 7 | ¿Hacia dónde gira? | `spin-way` | gira o no gira | igual o al revés que la vecina | hacia dónde gira la tercera |
| 8 | El juguete a medias | `assembly` | qué pieza falta | qué va antes | qué paso sobra |
| 9 | ¿Por qué ha pasado? | `cause-effect` | qué ha hecho caer el vaso | unir causa y efecto | una cadena de tres causas |
| 10 | El tren que sale antes | `train-times` | el que va delante | el que sale antes, en punto | cuánto falta, en horas |
| 11 | La palanca | `levers` | qué lado baja | dónde empujar para subir | qué contrapeso lo equilibra |
| 12 | Repaso del reloj | `clock-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Leer y calcular

Regla de Rafael (24 de diciembre de 2026): a partir del mundo 4, las pruebas de final de fase pueden incluir sumas, restas y preguntas para quien empieza a leer; a partir del 8, también multiplicaciones, divisiones y preguntas para quien ya sabe leer. En este mundo se **añaden** a lo que enseña cada prueba, sin sustituirlo:

| Nivel | Prueba | Edad | Pregunta que se añade | Ejemplo |
|---|---|---|---|---|
| 3 | De día y de noche | 5-6 años | leer una palabra corta y tocar su dibujo | «luna» |
| 10 | El tren que sale antes | 5-6 años | restar los viajeros que bajan | 5 − 2 = 3 |
| 11 | La palanca | 5-6 años | sumar pesas para equilibrar | 2 + 1 = 3 |
| 2 | La rueda que falta | 7-8 años | dividir los dientes para saber las vueltas | 30 ÷ 10 = 3 |
| 4 | ¿Qué hora es? | 7-8 años | leer la hora escrita | «son las cuatro y media» |
| 8 | El juguete a medias | 7-8 años | multiplicar las ruedas de varios juguetes | 3 × 4 = 12 |
| 9 | ¿Por qué ha pasado? | 7-8 años | leer una frase y elegir su causa | «la bombilla no se enciende»: «el cable está roto» |
| 10 | El tren que sale antes | 7-8 años | repartir viajeros en vagones iguales | 12 ÷ 3 = 4 |
| 11 | La palanca | 7-8 años | multiplicar pesas iguales | 3 × 2 = 6 |

- Es como mucho una de las tres preguntas, siempre la tercera. Un nivel lleva cuentas o lectura, no las dos.
- De 5 a 6 años, palabras sueltas y sumas o restas hasta 10; ni × ni ÷.
- De 7 a 8 años, multiplicar por 2, 3, 4, 5 y 10 y divisiones exactas de esas tablas, con signos; frases de hasta cinco palabras, en minúscula.
- Se lee el contenido, nunca la consigna, que sigue siendo un dibujo.
- De 3 a 4 años no hay nada que leer ni que calcular.
- Si el niño falla, la pista lo enseña con dibujos: la palabra se convierte en su dibujo y la cuenta, en puntos que se juntan, se quitan o se reparten. Así quien aún no lee también puede acabar.
- Los retos del recorrido no cambian. En el castillo, como mucho una de las dos preguntas es de leer o calcular.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Ratón de cuerda | `windup-mouse` | 1 | patrulla | Un juguete de hojalata que va de lado a lado con la llave girando; se salta. |
| Polilla de farol | `lamp-moth` | 2 | fila en ondas | Vuela sola, sube y baja alrededor de la luz; se pasa por debajo cuando sube. |
| Carretilla de vapor | `steam-cart` | 3 | patrulla | Va de un lado a otro con un silbido al girar. |
| Válvula | `valve` | 5 | asoma | Suelta un chorro de vapor hacia arriba siempre en el mismo sitio; antes tiembla y silba. |
| Martillo | `drop-hammer` | 7 | cae | Baja en su columna después de que su sombra crezca, y sube despacio: entonces se pasa. |
| Toro de vapor | `iron-bull` | 10 | rueda | Una máquina de hierro. Suelta vapor por el morro para avisar y corre hasta el otro extremo: entonces se salta. |

## Selector y desbloqueo

El botón del mundo lleva un reloj con un engranaje. Se abre al terminar el nivel 12 del Renacimiento (`gate: { after: { world: 'renacimiento', level: 12 } }`, sin `openAge`). No lleva `devOnly`: en desarrollo y en las previews, mientras falte el mundo 9, sale abierto; en el juego publicado, con candado.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 5 años entiende que un engranaje mueve al siguiente? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
