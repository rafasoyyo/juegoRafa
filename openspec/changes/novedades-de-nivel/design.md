# Design

## Context

`LevelScene` tiene más de 1.100 líneas y la validación usa un alcance de salto, una velocidad y un hueco máximo fijos.

## Goals / Non-Goals

**Goals:** que cada mundo añada su novedad sin abrir `LevelScene`.

**Non-Goals:** programar las nueve novedades, que van en el cambio de cada mundo.

## Decisions

### Dos partes, como los retos

Pura: `parse`, `validate`, `duration` y `jumpAt(x)`, que da el salto en cada punto. De juego: `create`, `update(dt)` y `destroy`, con acceso al zorro, al suelo y a las zonas de reto por una interfaz pequeña.

### El salto como dato

`JumpProfile` (altura, alcance, caída) sustituye a las constantes. El valor normal da los mismos números que hoy, así que los niveles actuales no cambian. Gravedad baja, caballo y alas solo devuelven otro perfil.

### Zona de reto protegida

`validate` rechaza cualquier novedad a menos de 3 baldosas de un reto. La gravedad baja, que ocupa el nivel entero, es la excepción: los huecos y las puertas se ensanchan y suben según su salto.

### Una novedad de ejemplo

El cambio incluye una novedad mínima solo de pruebas, para que los mundos copien su forma.

## Risks / Trade-offs

- [Cambiar la validación rompe niveles actuales] → Una prueba compara la duración y los errores de los 36 niveles antes y después.
- [Un contrato corto obliga a volver a tocar la escena] → Antes de cerrarlo se repasa con las nueve novedades de los documentos de los mundos.
