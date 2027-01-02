# Design

## Context

Rumbo en `docs/MUNDO-8.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | El escudo partido | `split-shield` | `pared` | elegir uno |
| B | El puente levadizo | `drawbridge` | `hueco` | elegir uno |
| C | La tarta del banquete | `feast-cake` | `transporte` | elegir uno |
| D | El tablero gigante | `giant-board` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`caballo` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. Cambian el alcance del salto y el tamaño del dibujo, no el cuerpo físico de Rufo, para no romper `retos-sin-atajos`.

### Enemigos con movimientos del catálogo

- `ram`: movimiento «patrulla». Pasea de lado a lado con la cabeza baja; se salta.
- `dragonfly`: movimiento «fila en ondas». Vuela sola, sube y baja; se pasa por debajo cuando sube.
- `dummy`: movimiento «gira». Gira sobre su poste con un brazo a cada lado; se pasa cuando los brazos están arriba.
- `hay-bale`: movimiento «rueda». Rueda por un tramo corto; antes se balancea.
- `dragon-kite`: movimiento «picado». Una cometa de tela con forma de dragón. Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir.
- `walking-armor`: movimiento «patrulla con parada». Una armadura vacía que camina con pasos de lata. Cada poco se le cae la visera y se para a subirla: entonces se salta.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12], `spikesPerLevel` es [0, 0, 0, 2, 3, 3, 4, 4, 4, 5, 5, 6] y `narrowSpikesUntil`, 5. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-8.md`.

### Nombres reservados

Ambientes: `aldea-medieval`, `molino-viento`, `prado-torneo`, `bosque-robles`, `puente-piedra`, `posada-noche`, `vinedos`, `ruinas-niebla`, `taller-estandartes`, `cocinas`, `muralla`, `patio-armas`. Pruebas: `half-or-whole`, `fair-share`, `other-half`, `half-group`, `banner-match`, `double-it`, `bigger-piece`, `round-seats`, `fold-it`, `ring-score`, `build-whole` y `knights-review`. Meta: `round-table`. Texturas, SVG y efectos llevan el prefijo `caballeros-`. Nadie más usa estos nombres.

### Cuentas y lectura, solo en la tercera pregunta

Rafael permite, desde el mundo 8, multiplicar, dividir y leer en las pruebas de final de fase. Se usa donde ya había partes iguales: repartir es dividir y el doble es multiplicar por 2. El generador da la cuenta o la frase como dato y la vista la escribe; la pista enseña lo mismo dibujado. *Alternativa descartada:* pruebas sueltas de tablas o de lectura, que no enseñan partes iguales.

### La prueba 3 usa una vidriera

Con el escudo, «La mitad que falta» repetía el reto A. La vidriera redonda tiene 12 pétalos iguales, así que la mitad, el tercio y el cuarto se pueden contar.

### El mundo anterior no hace falta para programar

Mientras `arabes` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

### Las anillas hacen del caballo un juego, no un atajo

Solo con un salto más largo, el tramo a caballo era correr sin nada que hacer. Con las anillas hay algo que lograr en cada metro, sin castigo si se falla. Se calculan con los fosos del tramo (`ringsFor`), así que el JSON sigue siendo `{ inicio, fin }`. *Alternativa descartada:* que dieran galletas; cambiaría el recuento de estrellas de la fase.

### El caballo no guarda estado

Rufo va montado si su `x` está entre `inicio` y `fin`. Retroceder lo baja y volver a entrar lo monta; no puede quedarse a medias. El caballo solo cambia la velocidad del salto, no su altura, y el dibujo de Rufo se levanta cambiando su punto de apoyo: el cuerpo físico es el de siempre.

### El poder es un escudo que rebota

`bounce` es el único poder que juega con los rivales en lugar de esquivarlos. *Alternativas descartadas:* planear (Arcoíris y mundo 9), volar (Egipto) y construir en el aire (mundo 7).

### Un foso de una baldosa a caballo no se nota

Los fosos de los tramos a caballo son anchos también en el nivel 5. El resto del nivel los mantiene estrechos.

## Risks / Trade-offs

- [Tramos a caballo] → Cambian el alcance del salto y el tamaño del dibujo, no el cuerpo físico de Rufo, para no romper `retos-sin-atajos`.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años ve que las partes tienen que ser iguales o le basta con que haya dos?
- [Las normas comunes piden que nada se lea] → Las cambia un solo cambio común contra `dev`, igual para los mundos 4 a 12. Las preguntas con palabras no se programan hasta que esté.
- [Un niño de 7 u 8 años que aún no lee] → Solo es una pregunta de tres y su pista la dibuja; se mira en la prueba con niños.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
