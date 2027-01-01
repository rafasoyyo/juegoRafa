# Design

## Context

Los registros existen desde `mundos-desacoplados`, pero sus listas de tipos son uniones escritas a mano en archivos compartidos.

## Goals / Non-Goals

**Goals:** que dos mundos cualesquiera se fusionen en `dev` en cualquier orden sin tocar los mismos archivos, salvo la línea de `worlds/registry.ts`.

**Non-Goals:** cambiar el comportamiento de los mundos 1 a 3 o renombrar sus archivos.

## Decisions

### Una carpeta de altas por mundo

Cada mundo del 4 en adelante tiene dos carpetas de altas, ya creadas y vacías:

- `src/learning/quiz/worlds/mundo-N/`: `kinds.ts` (tipos de prueba y dibujos nuevos) y `quizzes.ts` (generador y texto para el adulto).
- `src/game/mechanics/mundo-N/`: `kinds.ts` (nombres de retos, enemigos, ambientes y efectos), `data.ts` (sus datos, sin Phaser) y `views.ts` (lo que se dibuja).

El registro común las junta y ningún mundo lo toca. Los nombres van aparte de los datos (`kinds.ts` no importa valores) para que los tipos comunes puedan cargarlos sin ciclos. Olvidar una entrada rompe la compilación, y un nombre repetido, las pruebas. Las carpetas usan el número, no el identificador, para respetar «El motor no distingue mundos». *Descartado:* comentarios-marca en listas únicas, que aún chocan cuando dos ramas añaden líneas contiguas; y un archivo por mundo en cada registro, que reparte un mundo en ocho sitios.

### Los mundos 1 a 3 se quedan donde están

Están terminados y publicados: sus altas siguen en los registros comunes. Moverlas no ayuda a trabajar en paralelo.

### Dibujos del paisaje como datos

Un ambiente puede llevar `plants`, los dibujos propios del mundo que se plantan entre las colinas, y `decor: 'plain'` si no quiere la decoración común. Así un paisaje nuevo no toca `widgets.ts` ni `BootScene`.

### Licencias por mundo

`LICENSES.md` gana un apartado por mundo; cada rama escribe en el suyo.

## Risks / Trade-offs

- [Unir objetos afloja los tipos] → Una prueba comprueba que no hay claves repetidas entre mundos y que cada tipo está en todos sus registros.
- [`src/learning/` no puede importar Phaser] → Las altas puras y las vistas van en archivos distintos, como ahora.
