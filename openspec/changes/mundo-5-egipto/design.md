# Design

## Context

Rumbo en `docs/MUNDO-5.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| A | La puerta de los signos | `sign-door` | `pared` | elegir uno |
| B | El puente de los escribas | `scribe-bridge` | `hueco` | elegir uno |
| C | La barca del Nilo | `nile-boat` | `transporte` | elegir uno |
| D | Las losas del templo | `temple-slabs` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La novedad es un dato del nivel

`empujables` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. El bloque se mueve con la física del zorro: se prueba que no lo aplasta contra una pared ni lo empuja a través de ella.

### Enemigos con movimientos del catálogo

- `nile-croc`: movimiento «patrulla». Pasea despacio pegada al suelo; se salta.
- `pied-kingfisher`: movimiento «fila en ondas», de uno solo. Sube y baja; se pasa por debajo cuando sube.
- `scarab`: movimiento «patrulla». Empuja su bola de un lado a otro, despacio, y se da la vuelta al llegar al final.
- `cobra`: movimiento «asoma». Sale de un cesto siempre en el mismo sitio; antes, el cesto tiembla.
- `dust-devil`: movimiento «patrulla con parada». Avanza girando y cada poco se para y se encoge: entonces se salta.
- `nile-kite`: movimiento «picado». Espera en lo alto, su sombra crece, baja rozando el suelo y sube; se pasa mientras espera.

### El grado de los retos llega de la pieza común

El cambio común `escalera-de-dificultad` da a cada reto su grado (1, 2 o 3). Aquí solo se decide qué cambia en cada grado, dentro de los límites de la edad. Mientras la pieza no esté en `dev`, el grado 1 se deduce de la demostración y los demás son 2.

### Las cuentas y la lectura van dentro de las pruebas

Son una variante de la tercera pregunta en seis tipos de este mundo, no tipos aparte: el generador recibe la franja y el número de pregunta y decide. Las palabras salen de una lista cerrada en `src/learning/`, con su dibujo. *Alternativa descartada:* pruebas propias de cuentas y de lectura, que dejarían niveles sin la idea del mundo. La regla general de los mundos 4 a 12 va en un cambio común; aquí solo está el reparto de este mundo.

### Nombres reservados

Ambientes: `delta-nilo`, `papiros`, `aldea-adobe`, `palmeral`, `cantera-caliza`, `embarcadero-nilo`, `desierto-rojo`, `templo-columnas`, `jardin-templo`, `taller-escriba`, `rampa-obra`, `pie-piramide`. Pruebas: `sign-pairs`, `sign-legend`, `egypt-count`, `sign-order`, `missing-sign`, `boat-load`, `two-for-one`, `sign-hunt`, `write-message`, `secret-code`, `pyramid-rows` y `egypt-review`. Meta: `pyramid-blocks`. Texturas, SVG y efectos llevan el prefijo `egipto-`. Nadie más usa estos nombres.

### El mundo anterior no hace falta para programar

Mientras `prehistoria` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Bloques que se empujan] → El bloque se mueve con la física del zorro: se prueba que no lo aplasta contra una pared ni lo empuja a través de ella.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 5 años usa la leyenda o elige el dibujo que más le gusta?
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
