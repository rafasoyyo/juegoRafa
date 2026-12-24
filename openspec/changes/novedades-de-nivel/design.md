# Design

## Context

`LevelScene` tiene más de 1.100 líneas y la validación usa un alcance de salto, una velocidad y un hueco máximo fijos.

## Goals / Non-Goals

**Goals:** que cada mundo añada su novedad sin abrir `LevelScene`.

**Non-Goals:** programar las nueve novedades, que van en el cambio de cada mundo.

## Decisions

### Dos partes, como los retos

Pura (`features/feature.ts`): `parse`, `zones`, `jumpAt(x)`, `validate`, `seconds` y `blocksTotal`. De juego (`features/feature-view.ts`): una función que la monta y devuelve `update` y, si le hace falta, `onBlock`. Llega al zorro, a los botones y al suelo por `FeatureHost`. No hay `destroy`: lo que crea en la escena se destruye con ella.

### El salto como dato

`JumpProfile` (impulso, gravedad, carrera, caída máxima y subida alcanzable) sustituye a las constantes. El valor normal da los mismos números que hoy, así que los niveles actuales no cambian. Gravedad baja, caballo y alas solo devuelven otro perfil. En el juego, el salto cambia solo al pisar suelo, para que un arco no se corte a mitad. Un foso ancho se comprueba al despegar y al aterrizar: no puede salirse de su tramo.

### Zona de reto protegida

`validate` rechaza cualquier novedad a menos de 3 baldosas de un reto. La gravedad baja, que ocupa el nivel entero, es la excepción: los huecos y las puertas se ensanchan y suben según su salto.

### Una novedad de ejemplo

El cambio incluye una novedad mínima solo de pruebas, para que los mundos copien su forma.

### Repaso con las nueve novedades

| Novedad | Parte pura | Parte de juego |
|---|---|---|
| `penumbra` (4) | Sin tramos ni salto propio | Sombra que sigue a `fox`; antorchas al pasar |
| `empujables` (5) | `zones` del carril; `jumpAt` con más `rise` junto a la plataforma alta | `solid` para el bloque y `pressed` para empujar |
| `caminos` (6) | `zones` del tramo y `blocksTotal` por parejas | `onBlock` y `spendBlock` para apagar la pareja |
| `surtidores` (7) | `zones` y `jumpAt` con más `rise` | Velocidad de `fox` y `support` para poder saltar |
| `caballo` (8) | `jumpAt` con más alcance, `seconds` si corre más | Caballo delante del zorro y `hideLegs` |
| `alas` (9) | `jumpAt` con menos `maxFall` | `pressed.jump` y velocidad de caída; `solid` para el toldo |
| `cintas` (10) | `zones` | Cinta: `carry` en x; rueda: `solid` y `carry` en los dos ejes |
| `gravedad` (11) | `everywhere` y `jumpAt` | Solo dibujo y sonido |
| `companero` (12) | `zones` de los botones | Robot propio que repite `pressed` con retardo; `solid` para lo que abre |

Ninguna necesita tocar la escena.

## Risks / Trade-offs

- [Cambiar la validación rompe niveles actuales] → Una prueba compara la duración y los errores de los 36 niveles antes y después.
- [Un contrato corto obliga a volver a tocar la escena] → Antes de cerrarlo se repasa con las nueve novedades de los documentos de los mundos.
