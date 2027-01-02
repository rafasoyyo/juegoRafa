# Mundo 12: Los recuerdos del robot

Aprobado por Rafael el 24 de diciembre de 2026, con su boceto (<https://claude.ai/artifact/WssYHN1yhTf8JgKduN1QNT>). Desarrolla el mundo 12 de `docs/PLAN-MUNDOS.md`, que Rafael aprobó ese día. Las piezas comunes, el orden y el reparto entre agentes están en `docs/MUNDOS-EN-PARALELO.md`; los requisitos, en `openspec/changes/mundo-12-ia/`.

Este documento manda sobre las specs de `openspec/specs/` en lo que toca al mundo 12. Si algo discrepa, se pregunta antes de cambiarlo.

## La idea

El pequeño robot del observatorio está despierto, pero no recuerda nada. Rufo le enseña lo aprendido en el viaje: cada nivel vuelve a una época ya visitada y le devuelve un **recuerdo**. Aquí el niño aprende a **enseñar con ejemplos**: descubre una regla, encuentra un error y ve que una máquina aprende de lo que le damos y que somos nosotros quienes la corregimos.

- 12 niveles y un castillo, como parada propia del mapa después del nivel 12.
- 4 retos en el recorrido: A, B y C se resuelven golpeando bloques desde abajo; D, saltando.
- Novedad de juego: **el robot que imita**.
- 3 franjas de edad: 3-4, 5-6 y 7-8.

## Cómo empieza y cómo acaba

**Empieza.** En el observatorio, el robot abre los ojos y saluda. Su pantalla está vacía. Lalo le enseña un dibujo del arcoíris y se enciende una luz pequeña.

**Meta en el mapa.** 12 recuerdos del robot: cada nivel terminado enciende un recuerdo en la pantalla del robot.

**Acaba.** Se ve una vez por perfil, al volver al mapa tras el nivel 12, y se salta tocando:

1. Se enciende el último recuerdo y la pantalla del robot se llena de luz.
2. El robot repasa el viaje: el río, el huevo, la hoguera, la pirámide, el acueducto, la estrella, la mesa, el cuaderno, el reloj y la constelación.
3. El robot proyecta un arcoíris que llega hasta la madriguera de Rufo, donde empezó todo. Rufo, Lalo y el robot lo miran juntos. Es el final del viaje y ningún mundo se abre después.

## El mapa

El camino recorre doce recuerdos, cada uno con el paisaje de una época: colina del arcoíris, río, isla, valle nevado, Nilo, acueducto, jardín de azulejos, reino, ciudad de talleres, gran reloj, cielo de estrellas y observatorio; después, la sala del telescopio, que es el castillo. Es tan ancho como los de los otros mundos y se desplaza. Arriba está la meta: 12 recuerdos del robot. El juego no muestra los nombres de los sitios.

## Decisiones

De Rafael (24 de diciembre de 2026):

- El tema, lo que se aprende y su lugar en el orden de los mundos.
- **Sin atajo por edad**: se abre al terminar el nivel 12 del universo, para todas las edades.
- **Dibujo para 7-8 años**: proporciones reales y sin caras sonrientes en objetos ni animales.
- **Cálculo y lectura en la bandera**: las pruebas de final de fase pueden incluir sumas, restas, multiplicaciones y divisiones, y preguntas para niños que saben leer.

Aprobadas por Rafael con el boceto (24 de diciembre de 2026):

- **Nombre**: «Los recuerdos del robot».
- **Sin inteligencia artificial de verdad**: el robot es un personaje con respuestas preparadas. El juego no se conecta a ningún servicio ni recoge datos del niño.
- **El robot se equivoca con naturalidad**: duda, prueba y da las gracias cuando se le corrige. No castiga ni se enfada.
- **Los paisajes son dibujos propios de este mundo**: recuerdan a los otros, pero no importan nada de sus carpetas. Así se puede programar aunque los demás no estén terminados.
- **Cálculo y lectura desde los 5 años**: en siete pruebas, la tercera pregunta usa cuentas o palabras (ver «Preguntas con cálculo y lectura»). El resto sigue sin texto, y con 3 y 4 años no cambia nada.
- **El mapa dura un día**: amanece en la colina y es de noche en el observatorio. Lo ya recordado tiene color y lo que falta sigue en penumbra.
- **Dos drones distintos**: el que ayuda es ancho, de metal crema y con plataforma; el enemigo, pequeño, gris y con luz coral.
- **Orden del castillo**: reto A, pregunta, reto B, pregunta y reto C.
- **Las reglas son siempre visibles**: color, forma, tamaño, clase o cantidad. Nunca hay que adivinar algo que no se ve.

De Rafael (28 de diciembre de 2026): **rivales propios** de este mundo desde el nivel 1, en lugar del erizo y la abeja, y **dificultad que sube** de un nivel al siguiente. Los rivales elegidos y los números son una propuesta.

De Claude, al programarlo (2 de enero de 2027), que Rafael puede cambiar:

- **Poder: el eco** (`echo`). Una copia de luz de Rufo va por delante y repite sus saltos: abre los bloques «?» que golpea y deja quietos unos segundos a los rivales que toca. No cambia el salto.
- **Amigos**, del nivel 1 al 12: panda rojo, capibara, iguana, reno, ibis, armadillo, suricata, perezoso, koala, cuco, zarigüeya y panda.
- **Una cámara en cada nivel**: si Rufo toca su botón saltando, sale una foto suya en esa época, con la ropa que lleve. Es un dibujo del juego: no usa la cámara del móvil ni guarda nada. No da galletas.
- **El robot que imita** sale en los niveles 5, 7, 8, 10, 11 y 12: su botón baja un escalón de luz que lleva a un piso alto con bloques.
- **El robot despierta** en el nivel 1, con Lalo y el arcoíris.
- **Hasta 165 s con calma** desde el nivel 9, como en los mundos 7 a 10.
- **Las palabras y frases de la bandera son las que tienen dibujo en el mundo**, para que la pista pueda enseñarlas.
- **En «Dos cajas», con 7 y 8 años**, la caja compartida es un tercer sitio entre las otras dos.
- **Sin `devOnly`**: lleva candado hasta superar el nivel 12 del mundo 11, como pidió Rafael para el 7 y el 8. Si el juego se publica sin el mundo 11, el 12 se queda con candado.

## Dirección de arte

- **Paleta y luz**: cada recuerdo, en dos tonos suaves con un solo color vivo, como una foto que se va coloreando; el observatorio, en azul noche con luces cálidas.
- **El robot**: pequeño, de metal crema con una pantalla por cara; sus ojos son dos luces, sin sonrisa dibujada. No se parece a ningún robot de película.
- **Ejemplos**: tarjetas con un marco igual, para que solo cambie lo que importa.
- **Sonido**: pitidos suaves, notas que se recuerdan y un tema que junta los de los otros mundos.
- **Todo es dibujo propio**, plano y sin contornos negros, anotado en `public/assets/LICENSES.md`.

## La novedad: el robot que imita

- En algunos tramos el robot camina por un piso propio, arriba o al fondo, y repite cada salto de Rufo medio segundo después.
- Si salta debajo de un botón, lo pulsa y se abre un paso con galletas o baja una plataforma.
- El robot no puede caerse, chocar con enemigos ni quedarse atrás: si Rufo avanza, lo sigue.
- Nunca bloquea: lo que abre el robot es un camino extra, y si el niño no lo consigue en tres intentos, Lalo pulsa el botón.
- Es un dato del recorrido: una lista `companero` con el inicio, el final y los botones de cada tramo.
- **Riesgo**: el retardo puede confundir a los de 3 y 4 años: en su franja el botón es más ancho y se ilumina cuando toca saltar.

## Los retos del recorrido

Los cuatro cortan el paso, no quitan galletas al fallar y nunca atascan: al tercer fallo, Lalo lo resuelve.

### A. Enséñale al robot

Una puerta con el robot delante y su bandeja de ejemplos, todos con algo en común; los bloques llevan tarjetas. Usa la pieza de la puerta (`pared`). Tipo en los datos: `teach-robot`.

- 3-4 años: la tarjeta del mismo color que los ejemplos, entre dos.
- 5-6 años: la tarjeta de la misma clase de cosa, entre tres.
- 7-8 años: la tarjeta que cumple los dos rasgos de los ejemplos, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | El robot junta las tarjetas, dibuja la regla en su pantalla y abre la puerta. |
| 1.er fallo | El robot compara la tarjeta con las demás, enseña lo que no coincide y la devuelve. |
| 2.º fallo | Lo que tienen en común los ejemplos se ilumina en todos a la vez. |
| 3.er fallo | Lalo señala el bloque: la tarjeta correcta va sola a la bandeja. |

### B. ¿Dónde se ha equivocado?

Un puente de tarjetas que el robot ha clasificado, con una mal puesta que deja un hueco; los bloques señalan tarjetas. Usa la pieza del hueco (`hueco`). Tipo en los datos: `fix-robot`.

- 3-4 años: la que es muy distinta de las demás, entre dos.
- 5-6 años: la que se parece pero no cumple la regla, entre tres.
- 7-8 años: el ejemplo que confundió al robot, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | La tarjeta mala sale, entra la buena y el puente se cierra. |
| 1.er fallo | La tarjeta señalada demuestra que cumple la regla y vuelve a su sitio. |
| 2.º fallo | La regla aparece en la pantalla del robot y las tarjetas la pasan de una en una. |
| 3.er fallo | Lalo señala el bloque: la tarjeta mala se aparta sola. |

### C. ¿Qué dirá el robot?

Un dron parado y el robot, que ha visto unos ejemplos con su respuesta y mira uno nuevo; los bloques llevan respuestas. Usa la pieza del transporte (`transporte`). Tipo en los datos: `predict-robot`.

- 3-4 años: su respuesta tras 2 ejemplos, entre dos.
- 5-6 años: su respuesta tras 3 ejemplos, entre tres.
- 7-8 años: su respuesta cuando uno de los ejemplos dice que no, entre tres.

| Momento | Qué pasa |
|---|---|
| Acierta | El robot dice lo mismo que el niño, el dron arranca y cruza con Rufo. |
| 1.er fallo | El robot da otra respuesta, señala el ejemplo en que se fija y espera. |
| 2.º fallo | Los ejemplos se repiten uno a uno junto al nuevo. |
| 3.er fallo | Lalo señala el bloque: el robot da la respuesta y el dron arranca. |

### D. La regla secreta

Un foso con plataformas dibujadas y el robot, que enseña un ejemplo que cumple su regla y otro que no. Usa la pieza de las piedras (`piedras`). Tipo en los datos: `secret-rule`.

- 3-4 años: pisar las que tienen el rasgo del ejemplo.
- 5-6 años: pisar las que cumplen la regla, que cambia de color a forma a mitad de camino con un aviso.
- 7-8 años: pisar las que cumplen los dos rasgos.

| Momento | Qué pasa |
|---|---|
| Acierta | Cada plataforma buena enciende una luz en la pantalla del robot. |
| 1.er fallo | El rasgo que importa se ilumina en el ejemplo. |
| 2.º fallo | Las plataformas buenas brillan de una en una. |
| 3.er fallo | Lalo vuela sobre el camino bueno: las plataformas malas se hunden del todo y queda el camino bueno. |

## Los 12 tramos

Cada reto se presenta solo, con demostración de Lalo, y después se mezcla con los anteriores. Niveles de 90 a 150 s con calma, y hasta 165 desde el 9.

| Nivel | Paisaje | Ambiente en los datos | Retos | Prueba de la bandera | Novedad |
|---|---|---|---|---|---|
| 1 | Recuerdo de la colina | `recuerdo-arcoiris` | A ×3 | ¿Con quién va? | Reto A con demostración; aparece: bicho de píxeles |
| 2 | Recuerdo del río | `recuerdo-rio` | A ×3 | El que no va | Primeros escalones; aparece: correo volador |
| 3 | Recuerdo de la isla | `recuerdo-volcan` | A ×3 | La respuesta del robot | Aparece: chispas |
| 4 | Recuerdo del valle nevado | `recuerdo-hoguera` | A ×2, B ×2 | Corrige la etiqueta | Reto B con demostración; primeros fosos |
| 5 | Recuerdo del Nilo | `recuerdo-nilo` | B ×4 | ¿Cuál es la regla? | Primer tramo con el robot que imita; aparece: dron despistado |
| 6 | Recuerdo del acueducto | `recuerdo-arcos` | A ×2, B ×2 | ¿Qué ejemplo le falta? | — |
| 7 | Recuerdo del jardín | `recuerdo-azulejos` | A ×2, C ×2 | ¿Está seguro? | Reto C con demostración; aparece: robot aspirador |
| 8 | Recuerdo del reino | `recuerdo-castillo` | B ×2, C ×2 | Los pasos del robot | — |
| 9 | Recuerdo de los talleres | `recuerdo-talleres` | A, B, C ×2, D | Dos cajas | Reto D con demostración |
| 10 | Recuerdo del reloj | `recuerdo-reloj` | B ×2, C ×2, D | De verdad o dibujado | Aparece: brazo de garra |
| 11 | Recuerdo de las estrellas | `recuerdo-estrellas` | A, B, C, D ×2 | ¿Lo decide el robot? | Los fosos más largos |
| 12 | Observatorio, de noche | `sala-observatorio` | A, B, C ×2, D | Repaso del viaje | Termina en la bandera, como todos |
| Castillo | El observatorio: la sala del telescopio, con los doce recuerdos en las paredes | el del nivel 12 | A, B y C, y dos preguntas | — | Da la medalla del robot |

## Cómo sube la dificultad

Sigue «Rivales y dificultad» de `docs/PLAN-MUNDOS.md`. La forma del nivel es la misma para todas las edades; cambian los retos y el tope de rivales.

| Nivel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Retos | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |
| Rivales | 4 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 11 | 12 | 13 |
| Fosos | 0 | 0 | 0 | 3 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 6 |

- **Fosos** de una baldosa hasta el nivel 4 y anchos desde el 5.
- **Con 3-4 años**: cuatro rivales como mucho, y no sale el brazo de garra.
- **Cada reto sube de grado** sin salirse de los límites de la edad. Grado 1 en el nivel que lo presenta, grado 3 en los niveles 10 a 12 (en el D, 11 y 12) y grado 2 en los demás:

| Reto | Grado 1, al presentarlo | Grado 3, al final |
|---|---|---|
| A | Las tarjetas malas no comparten nada con los ejemplos | Las tarjetas malas comparten un rasgo que no importa |
| B | La tarjeta mal puesta es muy distinta | La tarjeta mal puesta solo falla en un rasgo |
| C | El caso nuevo es igual que un ejemplo | El caso nuevo solo comparte con los ejemplos el rasgo que importa |
| D | Las plataformas malas se ven muy distintas | Las plataformas malas comparten un rasgo que no importa |

## Las pruebas de la bandera

Once tipos nuevos y un repaso, con el mismo contrato que las demás (`Question`, `AgeBand`, `Rng`). Tres preguntas por prueba.

| Nivel | Prueba | Tipo | 3-4 años | 5-6 años | 7-8 años |
|---|---|---|---|---|---|
| 1 | ¿Con quién va? | `goes-with` | por color | por clase de cosa | por dos rasgos |
| 2 | El que no va | `odd-example` | uno muy distinto | uno parecido | uno que cumple solo un rasgo |
| 3 | La respuesta del robot | `robot-guess` | con 2 ejemplos | con 3 ejemplos | con un ejemplo que dice que no |
| 4 | Corrige la etiqueta | `fix-label` | una etiqueta mal puesta de dos | una de tres | dos de cuatro |
| 5 | ¿Cuál es la regla? | `find-rule` | color o forma | color, forma o tamaño | dos reglas a la vez |
| 6 | ¿Qué ejemplo le falta? | `more-examples` | otro igual | uno que ayude a distinguir | el ejemplo que resuelve la duda |
| 7 | ¿Está seguro? | `sure-unsure` | se parece mucho o nada | a cuál se parece más | con cuál dudará el robot |
| 8 | Los pasos del robot | `robot-steps` | qué hace primero | ordenar 3 pasos | encontrar el paso que sobra |
| 9 | Dos cajas | `sort-boxes` | por color | por clase | por dos rasgos, con una caja compartida |
| 10 | De verdad o dibujado | `real-or-picture` | el gato y su dibujo | cuál es una foto y cuál un dibujo | qué le confunde al robot |
| 11 | ¿Lo decide el robot? | `kind-choice` | a quién pedir ayuda | qué puede hacer el robot y qué una persona | cuándo hay que preguntar a un adulto |
| 12 | Repaso del viaje | `robot-review` | una pregunta de tres pruebas anteriores | ídem | ídem |

### Preguntas con cálculo y lectura

En siete pruebas, la tercera de las tres preguntas usa cuentas o palabras. Las otras dos siguen siendo las de la tabla de arriba, y un nivel lleva cuentas o lectura, nunca las dos. Lo que se aprende no cambia: buscar la regla, el error o lo que tienen en común los ejemplos.

| Nivel | Prueba | 5-6 años | 7-8 años |
|---|---|---|---|
| 1 | ¿Con quién va? | la palabra de la misma clase: con un pez y un pájaro dibujados va «gato», no «llave» ni «flor» | todo en palabras: con «gato» y «pez» va «pájaro», no «barco» ni «llave» |
| 2 | El que no va | la suma que da otro resultado, con puntos: 2+2 entre 2+3, 4+1 y 3+2 | la división que da otro resultado: 10÷2 entre 8÷2, 12÷3 y 20÷5 |
| 3 | La respuesta del robot | una máquina de grupos iguales dibujados: 1 plato da 2 galletas y 2 platos dan 4; con 3, salen 6 | una máquina que multiplica o divide, con un ejemplo que dice que no: 2→4 y 3→6 sí, 3→5 no; con el 5, sale 10 |
| 4 | Corrige la etiqueta | una palabra mal puesta de tres: la casa dice «gato» | dos de cuatro: la manzana dice «pera» y el pájaro dice «gato» |
| 8 | Los pasos del robot | sin cambios | la frase que sobra entre cuatro: «Clava un clavo» entre los pasos para tener una flor |
| 9 | Dos cajas | un reparto exacto dibujado: 6 manzanas en dos cajas, 3 en cada una | las tablas de dos números, con una caja compartida: el 10 está en la del 2 y en la del 5 |
| 11 | ¿Lo decide el robot? | sin cambios | la pregunta que hay que consultar con un adulto: «¿En qué calle vives?» |

- **La consigna sigue siendo un dibujo**: lo que se lee son las tarjetas, nunca las instrucciones.
- **Quien aún no lee puede seguir**: al fallar, la pista enseña el dibujo de cada palabra o frase; al tercer fallo, Lalo señala la respuesta, como siempre.
- **El cálculo se puede contar**: la pista convierte los números en puntos o grupos iguales.
- **Límites de 5-6 años**: sumas hasta 10, grupos iguales y repartos exactos dibujados, sin los signos × ni ÷; palabras sueltas de hasta 5 letras.
- **Límites de 7-8 años**: multiplicaciones por 2, 3, 4, 5 y 10 y sus divisiones exactas, con números hasta 30; palabras de hasta 7 letras y frases de hasta 5 palabras, en minúscula de imprenta.
- En el repaso del nivel 12 y en el castillo, solo la última pregunta puede ser una de estas.
- Las reglas comunes de todos los mundos están en `docs/PLAN-MUNDOS.md`, en «Cuentas y lectura en la bandera».

## Enemigos

Tocarlos es un pinchazo que resta una galleta del nivel, sin bajar de 0. Avisan antes y nunca están junto a un reto. El movimiento viene del catálogo común; aquí solo se ponen el dibujo y los valores. Todos son de este mundo: no salen el erizo, la abeja ni los de otros mundos.

| Enemigo | Tipo | Desde el nivel | Movimiento común | Qué hace |
|---|---|---|---|---|
| Bicho de píxeles | `glitch-bug` | 1 | patrulla con parada | Un fallo del recuerdo, hecho de cuadritos. Corre y cada poco se queda congelado: entonces se salta. |
| Correo volador | `winged-mail` | 2 | fila en ondas | Un sobre con alas y sin texto que sube y baja; se pasa por debajo cuando sube. |
| Chispas | `spark` | 3 | asoma | Saltan hacia arriba siempre en el mismo sitio; antes el cable parpadea. |
| Dron despistado | `lost-drone` | 5 | gira | Da vueltas en círculo alrededor de un punto fijo. |
| Robot aspirador | `vacuum-bot` | 7 | patrulla | Va de un lado a otro, despacio, y se da la vuelta con un pitido. |
| Brazo de garra | `claw-arm` | 10 | cae | Cuelga de su carril, enciende una luz y su sombra crece; baja en su columna y sube despacio: entonces se pasa. |

## Selector y desbloqueo

El botón del mundo lleva la cara del pequeño robot. Se abre al terminar el nivel 12 del universo (`gate: { after: { world: 'universo', level: 12 } }`, sin `openAge`). No lleva `devOnly`: en desarrollo y en las previews, mientras falte el mundo 11, sale abierto; en el juego publicado, con candado.

## Prueba con niños

Antes de cerrar los valores, con el reto A jugable: ¿Un niño de 5 años dice qué tienen en común los ejemplos o elige la tarjeta que más le gusta? Lo que salga se ajusta en el generador, sin cambiar la spec si solo son valores.

## Fuera de este mundo

- La dificultad adaptativa y el repaso de lo fallado.
- Cambiar otros mundos o las piezas comunes: si hace falta algo de ellas, se pide en un cambio aparte contra `dev`.
- Sincronizar el progreso fuera del dispositivo.
