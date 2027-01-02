# Mundo 8: El torneo de la mesa redonda

Aprobado por Rafael el 24 de diciembre de 2026, junto con su [boceto](https://claude.ai/artifact/Q93dXxtgqgt6GN8s7x4yZt). Desarrolla el mundo 8 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-8-caballeros/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 8. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

Va a haber un gran torneo, pero los invitados no han llegado. Rufo recorre el reino a caballo y reúne los 12 estandartes de la **mesa redonda**, que está partida en 12 trozos iguales. Aquí el niño aprende las **partes iguales**: mitades, tercios y cuartos, y cuánto es el doble y la mitad.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **tramos a caballo**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** La sombra del caballo de ajedrez se convierte en un castillo en la colina. El escudero espera a Rufo con un caballo y le enseña la mesa vacía.

**Meta en el mapa.** Mesa redonda de 12 sitios: cada nivel terminado pone un estandarte en su sitio de la mesa.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Se coloca el último estandarte y los invitados se sientan.
2. El torneo se hace con anillas y cintas, y el escudero gana la suya. Todos comparten la tarta en partes iguales.
3. Un pintor viajero dibuja el banquete e invita a Rufo a su taller: en el lienzo se ve una ciudad con una gran cúpula. Así se abre el mundo 9, el Renacimiento.

Si el mundo 9 todavía no existe en esa versión, el final se queda en el paso 2.

## El mapa

El camino sube de la aldea al castillo: aldea, molino de viento, prado del torneo, bosque, río con puente, posada de noche, viñedos, ruinas con niebla, taller de estandartes, cocinas, muralla y patio de armas; después, la sala del banquete, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: mesa redonda de 12 sitios. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 de los árabes, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.
- **Cuentas y lectura en la bandera**: desde este mundo, las pruebas de final de fase pueden incluir multiplicaciones, divisiones y preguntas para niños que saben leer.

Aprobadas con el documento y el boceto:

- **Nombre**: «El torneo de la mesa redonda».
- **Torneo sin golpes**: anillas, cintas y puntería. Las lanzas son de torneo, con punta de tela, y nadie se cae ni pelea.
- **Partes de verdad iguales**: los trozos se comparan encajándolos uno sobre otro.
- **Las fracciones no se escriben con cifras**: se ven como trozos. Nada de 1/2 en ninguna franja.
- **Escudo redondo**: en uno con punta, los cuartos de arriba y de abajo no son iguales; en uno redondo sí, y encajan uno sobre otro.
- **Cartel del puente con dos barras**: la gris es la muestra y la roja, la cadena que hace falta: igual, la mitad o el doble.
- **Un estandarte por nivel**, con un dibujo de su paisaje.
- **Vidriera en la prueba 3**, para que no repita el escudo del reto A.

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (2 de enero de 2027), que Rafael puede cambiar:

- **Anillas de torneo** en los tramos a caballo: Rufo las ensarta al pasar y el poste muestra una cinta por cada una. No dan galletas.
- **Tramos a caballo** en los niveles 5, 8, 10, 11 y 12. Sus fosos son anchos también en el 5.
- **Poder: el escudo que rebota** (`bounce`). Rufo cae sobre un rival y sale hacia arriba; ni rivales ni pinchos le quitan galletas, y sobre un foso bota y sigue adelante.
- **Amigos**, del nivel 1 al 12: cerdo, topo, grillo, lince, culebra, gineta, estornino, petirrojo, gusano de seda, cangrejo de río, armiño y dragoncito.
- **Hasta 165 s con calma** desde el nivel 10, como en Roma.

## Dirección de arte

- **Paleta y luz**: madera, piedra gris, verdes de bosque y telas de color vivo, con luz de mañana.
- **Estandartes**: 12 dibujos propios, sin escudos reales. Ninguno repite dibujo ni color. Del nivel 1 al 12: casa, aspas, anilla, hoja de roble, puente, luna, uvas, arco, tijeras, cazo, torre y sol.
- **Personajes**: el escudero, la dama que dirige el torneo y la cocinera, con ropa de la época y proporciones reales.
- **Sonido**: cascos, trompeta de torneo, telas al viento y laúd.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: tramos a caballo

- En algunos tramos espera un caballo ensillado. Rufo monta al tocarlo y salta más lejos, con el mismo botón.
- El tramo acaba en un poste, donde Rufo baja solo. El caballo se queda atrás.
- A caballo se corre y se salta: no hay retos, bloques que golpear ni enemigos nuevos. Los fosos y vallas son más anchos, a la medida de su salto.
- Es un dato del recorrido: una lista `caballo` con el inicio y el final de cada tramo.
- **Riesgo**: cambian el alcance del salto y el tamaño del dibujo, no el cuerpo físico de Rufo, para no romper `retos-sin-atajos`.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. El escudo partido

Una puerta con un escudo grande y redondo al que le falta una parte; los bloques llevan trozos de escudo. Usa la pieza de la puerta (`pared`). Tipo en los datos: `split-shield`.

- 3-4 años: la mitad que falta, entre dos trozos.
- 5-6 años: la mitad o el cuarto que falta, entre tres trozos.
- 7-8 años: los tres cuartos que faltan, o los dos cuartos que hacen una mitad, entre tres trozos.

| Momento | Qué pasa |
|---|---|
| Acierta | El trozo encaja, el escudo brilla y la puerta se abre. |
| 1.er fallo | El trozo se posa en el hueco, sobra o falta un borde y vuelve. |
| 2.º fallo | Unas líneas dividen el escudo en partes iguales y el hueco se cuenta con ellas. |
| 3.er fallo | Lalo señala el bloque: el trozo correcto encaja solo. |

### B. El puente levadizo

Un puente levadizo subido, con una cadena de muestra y un cartel con dos barras que dice si hace falta una igual, la mitad o el doble; los bloques llevan cadenas. Usa la pieza del hueco (`hueco`). Tipo en los datos: `drawbridge`.

- 3-4 años: la cadena igual de larga que la muestra, entre dos.
- 5-6 años: la cadena que mide la mitad que la muestra, entre tres, con hasta 8 eslabones.
- 7-8 años: la mitad o el doble, entre tres cifras de eslabones, hasta 20.

| Momento | Qué pasa |
|---|---|
| Acierta | La cadena se engancha y el puente baja con un golpe. |
| 1.er fallo | El puente baja poco o se pasa, y vuelve a subir. |
| 2.º fallo | La muestra se dobla por la mitad, o se repite, eslabón a eslabón. |
| 3.er fallo | Lalo señala el bloque: la cadena correcta se engancha sola. |

### C. La tarta del banquete

Un carro de banquete con invitados y una tarta; los bloques muestran maneras de cortarla. Usa la pieza del transporte (`transporte`). Tipo en los datos: `feast-cake`.

- 3-4 años: cortarla para 2, entre una tarta en mitades y otra sin cortar.
- 5-6 años: cortarla para 3 o 4, con todos los trozos iguales, entre tres.
- 7-8 años: elegir qué trozo es mayor o qué corte da el mismo trozo, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada invitado recibe su trozo y el carro cruza con Rufo. |
| 1.er fallo | Los trozos se reparten y a un invitado le falta o le toca uno más pequeño. |
| 2.º fallo | Un trozo se pone sobre otro para ver si son iguales. |
| 3.er fallo | Lalo señala el bloque: la tarta se corta bien sola. |

### D. El tablero gigante

Un foso con casillas de tablero partidas con líneas y un estandarte que muestra cómo tienen que estar partidas. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `giant-board`.

- 3-4 años: pisar las casillas partidas, no las enteras.
- 5-6 años: pisar las casillas partidas en dos mitades iguales.
- 7-8 años: pisar las partidas en el número de partes iguales del estandarte: 2, 3 o 4.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada casilla buena suena una vez por parte. |
| 1.er fallo | El estandarte se ilumina y sus partes se separan un momento. |
| 2.º fallo | Las casillas buenas brillan de una en una. |
| 3.er fallo | Lalo vuela sobre el camino bueno: las casillas malas se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Aldea de casas de madera | `aldea-medieval` | A ×3 | Entero o partido | Reto A con demostración; aparece: carnero |
| 2 | Molino de viento | `molino-viento` | A ×3 | Partes iguales | Primeros escalones; aparece: libélula |
| 3 | Prado del torneo | `prado-torneo` | A ×3 | La mitad que falta | Aparece: muñeco giratorio |
| 4 | Bosque de robles | `bosque-robles` | A ×2, B ×2 | La mitad del grupo | Reto B con demostración; primeros fosos |
| 5 | Río con puente de piedra | `puente-piedra` | B ×4 | El estandarte igual | Primer tramo a caballo; aparece: bala de paja |
| 6 | Posada, de noche | `posada-noche` | A ×2, B ×2 | El doble | — |
| 7 | Viñedos en otoño | `vinedos` | A ×2, C ×2 | ¿Qué trozo es mayor? | Reto C con demostración; aparece: cometa dragón |
| 8 | Ruinas con niebla clara | `ruinas-niebla` | B ×2, C ×2 | Los sitios de la mesa | — |
| 9 | Taller de estandartes | `taller-estandartes` | A, B, C ×2, D | Dobla la tela | Reto D con demostración |
| 10 | Cocinas del castillo | `cocinas` | B ×2, C ×2, D | Las anillas | Aparece: armadura andante |
| 11 | Muralla con vistas al reino | `muralla` | A, B, C, D ×2 | Haz un entero | Los fosos más largos |
| 12 | Patio de armas, al atardecer | `patio-armas` | A, B, C ×2, D | Repaso del torneo | Termina en la bandera, como todos |
| Castillo | El castillo de la mesa redonda: la sala del banquete, en lo alto de la colina | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del escudo |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 3 | 4 | 5 | 5 | 6 | 7 | 8 | 9 | 10 | 10 | 11 | 12 |
| Fosos | 0 | 0 | 0 | 2 | 3 | 3 | 4 | 4 | 4 | 5 | 5 | 6 |

- **Fosos** de una baldosa hasta el nivel 5 y anchos desde el 6.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale la armadura andante.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | El trozo que falta y los otros tienen tamaños muy distintos | Los trozos se parecen y el hueco está girado |
| B | Cadenas de largos muy distintos | Cadenas que se llevan uno o dos eslabones |
| C | Una tarta bien cortada y otras que se ven mal de lejos | Cortes casi iguales: hay que fijarse en el trozo pequeño |
| D | Las casillas buenas se parten siempre igual | Las casillas buenas se parten de varias formas: en cruz, a lo largo o en diagonal |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | Entero o partido | `half-or-whole` | entero o partido | la mitad entre tres dibujos | mitad, tercio o cuarto |
| 2 | Partes iguales | `fair-share` | ¿están iguales los dos trozos? | qué tarta está bien partida | qué corte vale para 3 y cuál para 4 |
| 3 | La mitad que falta, en una vidriera redonda | `other-half` | completar una mitad | completar con un cuarto | completar con dos trozos distintos |
| 4 | La mitad del grupo | `half-group` | repartir 2 entre 2 | la mitad de 4, 6 u 8 | la mitad hasta 20 |
| 5 | El estandarte igual | `banner-match` | el mismo estandarte | el mismo, girado | el que tiene la misma parte pintada |
| 6 | El doble | `double-it` | otro igual | el doble hasta 10 | el doble hasta 20 |
| 7 | ¿Qué trozo es mayor? | `bigger-piece` | grande o pequeño | la mitad o el cuarto | ordenar mitad, tercio y cuarto |
| 8 | Los sitios de la mesa | `round-seats` | el sitio vacío | el sitio de enfrente | sentar a 4 a la misma distancia |
| 9 | Dobla la tela | `fold-it` | doblada queda igual o no | cómo queda al doblarla | cómo queda al doblarla dos veces |
| 10 | Las anillas | `ring-score` | cuántas anillas, hasta 3 | la mitad son rojas: cuáles | cuántas en 3 lanzamientos iguales |
| 11 | Haz un entero | `build-whole` | dos mitades | cuatro cuartos | mitad más dos cuartos |
| 12 | Repaso del torneo | `knights-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Cuentas y lectura

En seis pruebas, la tercera pregunta lleva una cuenta o algo que leer, nunca las dos cosas. De 3 a 4 años no cambia nada. Las pruebas 3, 7, 8, 9 y 11 siguen solo con dibujos.

| Nivel | Qué lleva | 5-6 años | 7-8 años |
|---|---|---|---|
| 1 | Lectura | la palabra «mitad» o «entero» y su trozo | «un tercio de la tarta» y su trozo |
| 2 | Cuenta | repartir 6 manzanas en 3 platos | 12 ÷ 4 |
| 4 | Cuenta | repartir 8 manzanas en 2 platos | 16 ÷ 2 |
| 5 | Lectura | la palabra «azul» y su estandarte | «la mitad es azul» y su tela |
| 6 | Cuenta | dos grupos iguales de 4 faroles | 9 × 2 |
| 10 | Cuenta | dos postes con 3 anillas cada uno | 3 × 4 |

- **5-6 años**: grupos iguales y repartos exactos dibujados, sin × ni ÷, y palabras sueltas.
- **7-8 años**: tablas del 2, 3, 4, 5 y 10 y sus divisiones exactas, con signos, y frases de hasta cinco palabras en minúscula.
- **Se lee el contenido, nunca la consigna.** La pista enseña el dibujo de la palabra o las cosas que se cuentan, así que nadie se atasca por no saber leer.
- En el repaso y en el castillo, como mucho una pregunta es de estas. En el repaso es la tercera.
- Los retos del recorrido no cambian: ahí no se lee ni se calcula con signos.

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Carnero | `ram` | 1 | patrulla | Pasea de lado a lado con la cabeza baja; se salta. |
| Libélula | `dragonfly` | 2 | fila en ondas | Vuela sola, sube y baja; se pasa por debajo cuando sube. |
| Muñeco giratorio | `dummy` | 3 | gira | Gira sobre su poste con un brazo a cada lado; se pasa cuando los brazos están arriba. |
| Bala de paja | `hay-bale` | 5 | rueda | Rueda por un tramo corto; antes se balancea. |
| Cometa dragón | `dragon-kite` | 7 | picado | Una cometa de tela con forma de dragón. Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. |
| Armadura andante | `walking-armor` | 10 | patrulla con parada | Una armadura vacía que camina con pasos de lata. Cada poco se le cae la visera y se para a subirla: entonces se salta. |

## Selector y desbloqueo

El botón del mundo lleva un escudo partido en cuartos. Se abre al terminar el nivel 12 de los árabes (`gate: { after: { world: 'arabes', level: 12 } }`, sin `openAge`). Mientras se construye lleva `devOnly: true`.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 5 años ve que las partes tienen que ser iguales o le basta con que haya dos? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La voz grabada: todo se explica con dibujos, animación y Lalo.
- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
