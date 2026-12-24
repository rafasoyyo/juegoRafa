# Design

## Context

Los registros existen desde `mundos-desacoplados`, pero sus listas de tipos son uniones escritas a mano en archivos compartidos.

## Goals / Non-Goals

**Goals:** que dos mundos cualesquiera se fusionen en `dev` en cualquier orden con, como mucho, una línea de importación por registro.

**Non-Goals:** cambiar el comportamiento de los mundos 1 a 3 o renombrar sus archivos.

## Decisions

### Un archivo de altas por mundo y registro

Cada mundo aporta `challenges/<mundo>.ts`, `enemies/<mundo>.ts`, `quiz/<mundo>.ts`, `ambients/<mundo>.ts` y `sfx/<mundo>.ts` con un objeto `as const`. El registro común los une y saca de ahí el tipo (`keyof typeof`), así que olvidar una entrada sigue rompiendo la compilación. Los archivos usan el número (`mundo-4.ts`), no el identificador, para respetar «El motor no distingue mundos». *Descartado:* comentarios-marca en listas únicas, que aún chocan cuando dos ramas añaden líneas contiguas.

### Las doce líneas, desde el principio

Este cambio crea ya los archivos vacíos de los mundos 4 a 12 y los une en el registro. Así ningún mundo toca el registro común: solo rellena su archivo.

### Licencias por mundo

`LICENSES.md` gana un apartado por mundo; cada rama escribe en el suyo.

## Risks / Trade-offs

- [Unir objetos afloja los tipos] → Una prueba comprueba que no hay claves repetidas entre mundos y que cada tipo está en todos sus registros.
- [`src/learning/` no puede importar Phaser] → Las altas puras y las vistas van en archivos distintos, como ahora.
