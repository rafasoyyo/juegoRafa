# Design

## Context

La versión solo está en `package.json` y el juego no la conoce. Los tres mundos y el hueco del cuarto salen de `worlds/registry.ts`.

## Goals / Non-Goals

**Goals:** una sola fuente para el número de versión, y que un adulto pueda verlo sin estorbar al niño.

**Non-Goals:** diseñar el mundo 4 o añadir una pantalla de ajustes.

## Decisions

- **Vite sustituye `__APP_VERSION__` por la versión de `package.json` al compilar.** Así basta con cambiar un sitio. Importar `package.json` desde el juego metería el archivo entero en lo que se descarga.
- **En la pantalla de inicio**, abajo a la izquierda sobre la tierra: se ve siempre al abrir y no hay botones cerca. Sin la «v», porque ninguna pantalla lleva letras que leer.
- **Una hoguera como icono**: es una de las pinturas de la cueva con la que acaba la isla en `docs/MUNDO-3.md`, y se reconoce a tamaño pequeño.

## Risks / Trade-offs

- [El niño toca el número] → no es un botón; tocarlo empieza el juego, como cualquier otro punto de la pantalla.
