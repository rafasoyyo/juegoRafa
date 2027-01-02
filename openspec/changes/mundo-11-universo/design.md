# Design

## Context

Rumbo en `docs/MUNDO-11.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | El robot de las flechas | `arrow-robot` | `pared` | elegir uno |
| B | Las luces de la nave | `ship-lights` | `pared` | golpes en orden |
| C | La lanzadera | `shuttle` | `transporte` | elegir uno |
| D | Saltos entre asteroides | `asteroids` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`gravedad` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. Los retos con hueco se miden con el salto largo: el lago y el puente de este mundo son más anchos y las puertas más altas.

### Enemigos con movimientos del catálogo

- `cargo-rover`: movimiento «patrulla». Lleva cajas de un lado a otro con una luz ámbar; se salta.
- `eye-probe`: movimiento «fila en ondas». Una cámara redonda que flota, sube y baja; se pasa por debajo cuando sube.
- `satellite`: movimiento «gira». Gira en círculo alrededor de un punto fijo; se pasa cuando está arriba.
- `meteor`: movimiento «cae». Cae siempre en la misma columna después de que su sombra crezca.
- `patrol-bot`: movimiento «patrulla con parada». Va de un lado a otro y cada pocos pasos se para a girar la antena: entonces se salta.
- `little-comet`: movimiento «picado». Una bola de hielo con cola. Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 12], `spikesPerLevel` es [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6] y `narrowSpikesUntil`, 4. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-11.md`.

### Calcular y leer, como variantes de la misma prueba

Rafael decidió el 24 de diciembre de 2026 que, desde el mundo 8, las pruebas de la bandera pueden incluir multiplicaciones, divisiones y preguntas para niños que saben leer, además de las sumas, restas y primeras palabras que se admiten desde el mundo 4. Aquí son variantes dentro del generador de su prueba, no tipos nuevos: comparten nombre, catálogo y dibujo, y el generador pone como mucho una por tanda, siempre la tercera. Así no desplazan la orientación y los pasos, que son el tema del mundo. *Alternativa descartada:* pruebas sueltas de cálculo y de lectura, que quitarían niveles a lo que enseña el universo.

### Lo decidido al dibujar el boceto

Cada luz de la nave tiene color y forma, para quien no distingue bien los colores. Los complementos de la tienda van dentro del casco. El fondo de las preguntas ya es el cielo del nivel (`QuizScene` lo toma del ambiente), así que sale de noche sin tocar la escena. El robot que despierta al final es el del mundo 12, con su mismo dibujo.

### Nombres reservados

Ambientes: `base-lanzamiento`, `estacion-espacial`, `invernadero-espacial`, `crateres-luna`, `cara-oculta`, `asteroides`, `planeta-rojo`, `luna-hielo`, `planeta-anillos`, `nebulosa`, `cola-cometa`, `puerta-constelaciones`. Pruebas: `rocket-way`, `light-sequence`, `robot-program`, `astronaut-sides`, `planet-row`, `who-is-alien`, `copy-constellation`, `launch-strip`, `sort-one-box`, `ship-from-above`, `comet-maze` y `space-review`. Meta: `constellation`. Texturas, SVG y efectos llevan el prefijo `universo-`. Nadie más usa estos nombres.

### El poder aparta a los rivales sin borrarlos

El anillo (`orbit`) no cambia el salto, así que no puede saltarse un reto ni sumarse a la gravedad baja. Cada rival atrapado deja de seguir su camino y de pinchar, y vuelve al acabar sin aparecer encima de Rufo. *Alternativa descartada:* un propulsor para volar, que en gravedad baja se saltaría las puertas.

### El traje es un dato del mundo

`WorldDef.suit` nombra el casco y las gafas; las escenas los dibujan sin saber en qué mundo están. El casco va por encima de lo de la tienda.

### El castillo admite novedades de nivel

`CastleDef.features` recibe las mismas novedades que un nivel, y el recorrido se valida con ese salto. Aquí solo se usa para la gravedad baja.

### El mundo anterior no hace falta para programar

Mientras `inventos` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Gravedad baja] → Los retos con hueco se miden con el salto largo: el lago y el puente de este mundo son más anchos y las puertas más altas.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 4 años entiende que la flecha mueve al robot?
- [Un niño de 5 a 8 años aún no lee o no calcula] → Como mucho una pregunta de tres, y al segundo fallo la palabra enseña su dibujo o los grupos se iluminan para contarlos.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
