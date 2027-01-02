# Design

## Context

Rumbo en `docs/MUNDO-12.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | Enséñale al robot | `teach-robot` | `pared` | elegir uno |
| B | ¿Dónde se ha equivocado? | `fix-robot` | `hueco` | elegir uno |
| C | ¿Qué dirá el robot? | `predict-robot` | `transporte` | elegir uno |
| D | La regla secreta | `secret-rule` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`companero` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. El retardo puede confundir a los de 3 y 4 años: en su franja el botón es más ancho y se ilumina cuando toca saltar.

### Enemigos con movimientos del catálogo

- `glitch-bug`: movimiento «patrulla con parada». Un fallo del recuerdo, hecho de cuadritos. Corre y cada poco se queda congelado: entonces se salta.
- `winged-mail`: movimiento «fila en ondas». Un sobre con alas y sin texto que sube y baja; se pasa por debajo cuando sube.
- `spark`: movimiento «asoma». Saltan hacia arriba siempre en el mismo sitio; antes el cable parpadea.
- `lost-drone`: movimiento «gira». Da vueltas en círculo alrededor de un punto fijo.
- `vacuum-bot`: movimiento «patrulla». Va de un lado a otro, despacio, y se da la vuelta con un pitido.
- `claw-arm`: movimiento «cae». Cuelga de su carril, enciende una luz y su sombra crece; baja en su columna y sube despacio: entonces se pasa.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [4, 4, 5, 6, 7, 8, 9, 10, 11, 11, 12, 13], `spikesPerLevel` es [0, 0, 0, 3, 3, 3, 4, 4, 5, 5, 6, 6] y `narrowSpikesUntil`, 4. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-12.md`.

### Nombres reservados

Ambientes: `recuerdo-arcoiris`, `recuerdo-rio`, `recuerdo-volcan`, `recuerdo-hoguera`, `recuerdo-nilo`, `recuerdo-arcos`, `recuerdo-azulejos`, `recuerdo-castillo`, `recuerdo-talleres`, `recuerdo-reloj`, `recuerdo-estrellas`, `sala-observatorio`. Pruebas: `goes-with`, `odd-example`, `robot-guess`, `fix-label`, `find-rule`, `more-examples`, `sure-unsure`, `robot-steps`, `sort-boxes`, `real-or-picture`, `kind-choice` y `robot-review`. Meta: `robot-memories`. Texturas, SVG y efectos llevan el prefijo `ia-`. Nadie más usa estos nombres.

### Cálculo y lectura, solo en la tercera pregunta

Rafael decidió el 24 de diciembre de 2026 que desde el mundo 8 las pruebas de la bandera pueden incluir multiplicaciones, divisiones y preguntas para niños que saben leer. Aquí van en la tercera pregunta de siete pruebas, dentro del mismo generador y con su misma semilla: así lo que enseña el mundo no cambia y quien no lee ni calcula puede acertar las otras dos. *Alternativa descartada:* tipos de prueba nuevos, que dejarían fuera alguna de las doce.

Las palabras y sus dibujos son una lista cerrada por prueba, sin sinónimos que den dos soluciones. La regla general, los dos dibujos (`operation` y `word`) y la pista los pone el cambio común `cuentas-y-lectura-en-la-bandera`; este mundo solo declara `quizSkills` (`sums: 'multiply'`, `reading: 'sentences'`) y pone sus preguntas.

### El mundo anterior no hace falta para programar

Como los mundos 7 a 10, lleva su puerta de verdad: `after: { world: 'universo', level: 12 }`, sin `openAge` ni `devOnly`. `worldAccess` ya cubre que el universo no esté registrado: en desarrollo y en las previews el mundo se abre, y en el juego publicado se queda con candado. Se prueba con una copia fingida del universo. Para jugarlo publicado, el mundo 11 tiene que entrar antes o a la vez.

### Lo que lo hace distinto de los demás mundos

- **Poder `echo`**: una copia de luz de Rufo va por delante e imita sus saltos, como el robot del mundo. Es el primer poder con el que se juega en dos sitios a la vez. Los rivales que toca se paran unos segundos, no para siempre como con el pincel. No toca el salto, así que no se pliega; los bloques de los retos no son bloques «?» y no le responden.
- **Cámara de los recuerdos**: la novedad `fotos` da en todos los niveles algo que tocar con sorpresa: una foto de Rufo, con su gorro y su capa, en la época del nivel. Es un dibujo del juego; no usa la cámara del dispositivo. *Descartado:* fotos que se colorean al pasar, que repiten los bocetos del mundo 9.
- **El robot que imita abre un piso alto**: su botón baja un escalón de luz que lleva a una plataforma con bloques a la que no se llega saltando. El robot repite la posición de Rufo de medio segundo antes, no solo el salto: así basta con saltar en la marca del suelo. *Descartado:* que el robot corra por su cuenta, que obliga a calcular el tiempo.
- **El robot despierta**: novedad `despertar`, solo en el nivel 1, como la maquinista del 10.
- **Las mismas tarjetas en todo el mundo**: los retos y las pruebas comparten un juego de cosas y de formas con sus rasgos (clase, color, forma y tamaño) en `src/learning/challenges/robot-cards.ts`. Así una sola prueba automática vigila que no haya dos soluciones.
- **Final sin paso siguiente**: ningún paso lleva `next`, porque no hay mundo 13.

## Risks / Trade-offs

- [El robot que imita] → El retardo puede confundir a los de 3 y 4 años: en su franja el botón es más ancho y se ilumina cuando toca saltar.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años dice qué tienen en común los ejemplos o elige la tarjeta que más le gusta?
- [Un niño de 7 años que aún no lee] → Es una pregunta de tres, y al fallar cada palabra enseña su dibujo.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
