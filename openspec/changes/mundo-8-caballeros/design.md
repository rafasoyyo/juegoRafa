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

- `dummy`: movimiento «gira». Gira sobre su poste con un brazo a cada lado; se pasa cuando los brazos están arriba.
- `hay-bale`: movimiento «rueda». Rueda por un tramo corto; antes se balancea.
- `crow`: movimiento «picado». Su sombra crece en el suelo, baja, pasa rozando y vuelve a subir.

### Nombres reservados

Ambientes: `aldea-medieval`, `molino-viento`, `prado-torneo`, `bosque-robles`, `puente-piedra`, `posada-noche`, `vinedos`, `ruinas-niebla`, `taller-estandartes`, `cocinas`, `muralla`, `patio-armas`. Pruebas: `half-or-whole`, `fair-share`, `other-half`, `half-group`, `banner-match`, `double-it`, `bigger-piece`, `round-seats`, `fold-it`, `ring-score`, `build-whole` y `knights-review`. Meta: `round-table`. Texturas, SVG y efectos llevan el prefijo `caballeros-`. Nadie más usa estos nombres.

### Cuentas y lectura, solo en la tercera pregunta

Rafael permite, desde el mundo 8, multiplicar, dividir y leer en las pruebas de final de fase. Se usa donde ya había partes iguales: repartir es dividir y el doble es multiplicar por 2. El generador da la cuenta o la frase como dato y la vista la escribe; la pista enseña lo mismo dibujado. *Alternativa descartada:* pruebas sueltas de tablas o de lectura, que no enseñan partes iguales.

### La prueba 3 usa una vidriera

Con el escudo, «La mitad que falta» repetía el reto A. La vidriera redonda tiene 12 pétalos iguales, así que la mitad, el tercio y el cuarto se pueden contar.

### El mundo anterior no hace falta para programar

Mientras `arabes` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Tramos a caballo] → Cambian el alcance del salto y el tamaño del dibujo, no el cuerpo físico de Rufo, para no romper `retos-sin-atajos`.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años ve que las partes tienen que ser iguales o le basta con que haya dos?
- [Las normas comunes piden que nada se lea] → Las cambia un solo cambio común contra `dev`, igual para los mundos 4 a 12. Las preguntas con palabras no se programan hasta que esté.
- [Un niño de 7 u 8 años que aún no lee] → Solo es una pregunta de tres y su pista la dibuja; se mira en la prueba con niños.
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
