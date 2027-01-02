# Proposal

## Why

Los mundos 4 a 12 añaden 27 enemigos, y casi todos se mueven de una de ocho maneras. Hoy cada enemigo escribe su movimiento, su aviso y su alcance en archivos compartidos (`enemy-motion.ts`, `enemy-layout.ts`).

## What Changes

- Un catálogo de ocho movimientos: patrulla, patrulla con parada, fila en ondas, asoma, cae, rueda, picado y gira.
- Cada enemigo nuevo es un movimiento, unos valores y un dibujo, en el archivo de su mundo.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** cambiar la cantidad de enemigos por nivel o la regla del pinchazo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `level-enemies`: catálogo de movimientos comunes con aviso.

## Impact

**Compartido** (spec `world-isolation`): `src/game/enemies/motions/`, nuevo. Los enemigos de los mundos 1 a 3 no cambian.

**Rendimiento** (spec `performance`): afecta poco. Los movimientos son funciones del tiempo, sin objetos nuevos por fotograma.

**Depende de** `altas-por-mundo`.
