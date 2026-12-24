# Design

## Context

Rumbo en `docs/MUNDO-9.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | El taller de pintura | `paint-studio` | `pared` | elegir uno |
| B | El puente del espejo | `mirror-bridge` | `hueco` | elegir uno |
| C | La máquina voladora | `flying-machine` | `transporte` | elegir uno |
| D | Los lienzos | `canvases` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`alas` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. Un niño de 3 o 4 años puede no mantener el botón: en su franja los huecos del tramo llevan debajo un toldo que lo devuelve arriba.

### Enemigos con movimientos del catálogo

- `pigeon`: movimiento «fila en ondas». Vuelan en fila de dos o tres; se pasa por debajo cuando suben.
- `paint-pot`: movimiento «asoma». Salpica hacia arriba siempre en el mismo sitio; antes burbujea.
- `clock-lion`: movimiento «patrulla con parada». Camina con pasos de cuerda y cada poco se para a darse cuerda: entonces se salta.

### Nombres reservados

Ambientes: `colinas-cipreses`, `camino-carros`, `puerta-ciudad`, `mercado-colores`, `talleres`, `canal`, `puente-casas`, `jardin-setos`, `plaza-estatuas`, `tejados`, `andamios`, `cupula`. Pruebas: `mix-colors`, `light-dark`, `art-mirror`, `near-far`, `top-view`, `shadow-artist`, `half-face`, `pattern-tiles`, `blueprint`, `who-sees`, `spot-difference` y `workshop-review`. Meta: `notebook`. Texturas, SVG y efectos llevan el prefijo `renacimiento-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `caballeros` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Planear con alas de tela] → Un niño de 3 o 4 años puede no mantener el botón: en su franja los huecos del tramo llevan debajo un toldo que lo devuelve arriba.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 6 años sabe qué color falta o prueba los tres botes?
- [Se programa a la vez que otros mundos] → Solo se tocan los archivos de altas propios; lo que falte en una pieza común se pide en un cambio contra `dev`.
