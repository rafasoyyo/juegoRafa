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

- `satellite`: movimiento «gira». Gira en círculo alrededor de un punto fijo; se pasa cuando está arriba.
- `meteor`: movimiento «cae». Cae siempre en la misma columna después de que su sombra crezca.
- `patrol-bot`: movimiento «patrulla con parada». Va de un lado a otro y cada pocos pasos se para a girar la antena: entonces se salta.

### Nombres reservados

Ambientes: `base-lanzamiento`, `estacion-espacial`, `invernadero-espacial`, `crateres-luna`, `cara-oculta`, `asteroides`, `planeta-rojo`, `luna-hielo`, `planeta-anillos`, `nebulosa`, `cola-cometa`, `puerta-constelaciones`. Pruebas: `rocket-way`, `light-sequence`, `robot-program`, `astronaut-sides`, `planet-row`, `who-is-alien`, `copy-constellation`, `launch-strip`, `sort-one-box`, `ship-from-above`, `comet-maze` y `space-review`. Meta: `constellation`. Texturas, SVG y efectos llevan el prefijo `universo-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `inventos` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Gravedad baja] → Los retos con hueco se miden con el salto largo: el lago y el puente de este mundo son más anchos y las puertas más altas.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 4 años entiende que la flecha mueve al robot?
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
