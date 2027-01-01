# Proposal

## Why

Al arrancar, el juego carga los dibujos y los ambientes de todos los mundos. Con 12 mundos serían unas cuatro veces más, y la espera inicial y la memoria crecerían en las tablets antiguas aunque el niño juegue solo un mundo.

## What Changes

- Al arrancar se carga solo lo común y el mundo que se va a mostrar.
- Cada mundo carga lo suyo al abrir su mapa y lo libera al cambiar de mundo.
- Sin conexión, los mundos ya instalados siguen funcionando.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** dividir la descarga de la PWA por mundos o dejar elegir cuáles instalar.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `performance`: carga y memoria por mundo.
- `pwa-hosting`: todos los mundos disponibles sin conexión.

## Impact

**Compartido** (spec `world-isolation`): `scenes/BootScene.ts`, `levels/ambients.ts`, `worlds/registry.ts` y la configuración de la PWA. Cada mundo declara sus recursos en su definición.

**Rendimiento** (spec `performance`): lo mejora; es su objetivo.

**Depende de** `altas-por-mundo`.
