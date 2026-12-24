# Design

## Context

`BootScene` carga todos los SVG y crea todos los degradados, y los recorridos se importan con `eager`.

## Goals / Non-Goals

**Goals:** que añadir un mundo no alargue el arranque.

**Non-Goals:** dividir la descarga de la PWA por mundos o dejar elegir cuáles instalar.

## Decisions

### Los recursos salen de la definición

`worldTextures(def)` (`src/game/worlds/world-textures.ts`) deduce lo que usa un mundo de lo que ya declara: enemigos, castillo, ambientes de sus niveles, adornos del mapa y los `SVGS` con su prefijo de `mechanics/mundo-N/data.ts`. No hace falta un `WorldDef.assets` que haya que mantener a mano. Un dibujo del mundo que se ve fuera de él (la medalla, el icono de su botón) lleva `common: true` y se carga al arrancar.

### Se guarda un solo mundo

`loadWorld(scene, def)` (`load-world.ts`) se llama en `preload` de `Map`, `Level` y `Quiz`: suelta lo que el mundo nuevo no usa, carga lo que falta y pinta sus cielos y decorados (`ui/decor-art.ts`). Con el mundo ya cargado no hace nada. Si tarda más de 150 ms, Rufo da saltitos sobre el blanco de la transición.

### Los recorridos siguen en el paquete principal

Los JSON pesan poco y se leen al arrancar, como antes. Con la CPU frenada ×4 el arranque baja de unos 3,8 s a 3,2 s, y las texturas en memoria, de 165 a entre 130 y 137.

## Risks / Trade-offs

- [El cambio de mundo tarda] → Se mide con la CPU frenada ×4; el objetivo es menos de 1,5 s, con Rufo dando saltitos en la transición. Medido: menos de 0,75 s la primera vez y menos de 0,45 s después.
- [Falta una textura al volver a un mundo] → Una prueba comprueba que cada recurso usado está declarado.
