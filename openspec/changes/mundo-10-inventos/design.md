# Design

## Context

Rumbo en `docs/MUNDO-10.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | Los engranajes | `gears` | `pared` | elegir uno |
| B | El puente de la luz | `light-bridge` | `hueco` | elegir uno |
| C | El tren de vapor | `steam-train` | `transporte` | elegir uno |
| D | La cinta de la fábrica | `factory-belt` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### Leer y calcular, dentro de cada prueba

No hay tipos nuevos: cada generador afectado (`day-night`, `gear-size`, `oclock`, `assembly`, `cause-effect`, `train-times`, `levers`) añade una variante para su franja, que sale solo en la tercera pregunta. Las frases son datos del generador, cortas y revisadas a mano. *Alternativa descartada:* pruebas aparte de cálculo y lectura, que cambiarían lo que enseña el mundo.

La regla común de «entenderse sin leer» (`flag-quiz`, `AGENTS.md` y `openspec/config.yaml`) es anterior a la decisión de Rafael. Se cambia aparte, contra `dev`; aquí solo consta lo de este mundo.

### La novedad es un dato del nivel

`cintas` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. La plataforma de la rueda se mueve en curva: se reutiliza el arrastre de la barca en los dos ejes y se prueba a 60 y 120 Hz.

### Enemigos con movimientos del catálogo

- `windup-mouse`: movimiento «patrulla». Un juguete de hojalata que va de lado a lado con la llave girando; se salta.
- `lamp-moth`: movimiento «fila en ondas». Vuela sola, sube y baja alrededor de la luz; se pasa por debajo cuando sube.
- `steam-cart`: movimiento «patrulla». Va de un lado a otro con un silbido al girar.
- `valve`: movimiento «asoma». Suelta un chorro de vapor hacia arriba siempre en el mismo sitio; antes tiembla y silba.
- `drop-hammer`: movimiento «cae». Baja en su columna después de que su sombra crezca, y sube despacio: entonces se pasa.
- `iron-bull`: movimiento «rueda». Una máquina de hierro. Suelta vapor por el morro para avisar y corre hasta el otro extremo: entonces se salta.

El primero y el segundo ocupan el lugar del erizo y la abeja, que no son de esta época: Rafael pidió el 28 de diciembre de 2026 rivales acordes a cada mundo. El último llega en el nivel 10, cuando ya no se presenta ningún reto. *Alternativa descartada:* más rivales de los que ya había, que suben la cantidad pero no enseñan nada nuevo que esquivar.

### La dificultad es un dato del mundo

`perLevel` es [3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11, 12], `spikesPerLevel` es [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6] y `narrowSpikesUntil`, 4. Cada reto recibe su grado de la pieza común `escalera-de-dificultad` y lo aplica dentro de los límites de la edad, como dice la tabla de `docs/MUNDO-10.md`.

### Nombres reservados

Ambientes: `molino-agua`, `mina`, `via-tren`, `estacion`, `fabrica-telas`, `altos-hornos`, `esclusas`, `puente-hierro`, `invernadero-cristal`, `central-electrica`, `ciudad-iluminada`, `taller-cohete`. Pruebas: `what-moves`, `gear-size`, `day-night`, `oclock`, `before-after`, `circuit`, `spin-way`, `assembly`, `cause-effect`, `train-times`, `levers` y `clock-review`. Meta: `clock`. Texturas, SVG y efectos llevan el prefijo `inventos-`. Nadie más usa estos nombres.

### Sin `devOnly`, y qué pasa si falta el mundo 9

Como los mundos 7 y 8, lleva su puerta de verdad: `after: { world: 'renacimiento', level: 12 }`, sin `openAge` ni `devOnly`. `worldAccess` ya cubre que el Renacimiento no esté registrado: en desarrollo y en las previews el mundo se abre, y en el juego publicado se queda con candado. Así no se cuela antes de tiempo ni falla; para jugarlo publicado, el mundo 9 tiene que entrar antes o a la vez.

### Lo que lo hace distinto de los demás mundos

- **Poder `magnet`**: los ocho anteriores cambian cómo se mueve Rufo o los rivales. Este trae las galletas. No toca el salto, así que no se pliega. *Descartado:* alas o resortes, que repiten el planeo y el rebote.
- **Relojes con campana**: la novedad `relojes` da un detalle que tocar en todos los niveles y enseña, sin decirlo, qué hora toca. La lista lleva la posición y la hora.
- **La maquinista**: novedad `maquinista`, solo en el nivel 1, como el sabio y el escudero.
- **Pruebas que se tocan o se mueven**: los engranajes giran de verdad, la corriente corre por el cable, la fila de piezas cae y la palanca se inclina al responder.
- **La rueda no usa cuerpos físicos**: la posición de sus plataformas es una función del tiempo y la novedad lleva a Rufo en los dos ejes. *Descartado:* plataformas de Arcade móviles, que lo sueltan al bajar y dependen de los fotogramas.

## Risks / Trade-offs

- [Cintas y ruedas en marcha] → La plataforma de la rueda se mueve en curva: se reutiliza el arrastre de la barca en los dos ejes y se prueba a 60 y 120 Hz.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años entiende que un engranaje mueve al siguiente?
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
