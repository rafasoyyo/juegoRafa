# Design

## Context

El workflow lista las ramas dos veces (en `on.push` y en la condición del job), y `devOnly` depende de `import.meta.env.DEV`, que es falso en cualquier versión compilada.

## Goals / Non-Goals

**Goals:** probar cada mundo en una tablet desde su enlace fijo.

**Non-Goals:** cambiar el despliegue a producción.

## Decisions

### Una variable de compilación

El workflow de preview compila con `VITE_DRAFT_WORLDS=1` y el juego abre los mundos `devOnly` si está en desarrollo o si existe esa variable. `npm run deploy` no la pone, y una prueba comprueba que el despliegue a producción tampoco.

### Las preview son para adultos

Usan otro dominio, así que su progreso no se mezcla con el del juego publicado.

## Risks / Trade-offs

- [Firebase limita los canales por sitio y no se ha comprobado el límite del plan del proyecto] → Es la primera tarea; si no caben 13, se quitan los de los mundos 1 a 3, que ya están terminados.
- [Un borrador llega a producción] → La variable solo existe en el workflow de preview.
