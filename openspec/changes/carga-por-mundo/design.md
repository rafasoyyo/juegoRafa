# Design

## Context

`BootScene` carga todos los SVG y crea todos los degradados, y los recorridos se importan con `eager`.

## Goals / Non-Goals

**Goals:** que añadir un mundo no alargue el arranque.

**Non-Goals:** dividir la descarga de la PWA por mundos o dejar elegir cuáles instalar.

## Decisions

### Recursos en la definición

`WorldDef.assets` lista los SVG con su tamaño. El mapa los carga antes de mostrarse, detrás de la transición que ya existe.

### Se guarda un solo mundo

Al cambiar de mundo se liberan las texturas del anterior. Las medallas y los iconos del selector son comunes.

### Recorridos al abrir el mundo

Los JSON y la definición siguen en el paquete principal (pesan poco); se analizan al abrir cada mundo.

## Risks / Trade-offs

- [El cambio de mundo tarda] → Se mide con la CPU frenada ×4; el objetivo es menos de 1,5 s, con Rufo corriendo en la transición.
- [Falta una textura al volver a un mundo] → Una prueba comprueba que cada recurso usado está declarado.
