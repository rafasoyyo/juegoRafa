# Proposal

## Why

Las previews automáticas solo llegan a `mundo5`. Además, un mundo en construcción solo se abre con `npm run dev`, así que en su preview el botón tiembla y Rafael no puede probarlo en la tablet.

## What Changes

- Previews para `mundo6` a `mundo12`.
- En las previews, los mundos en construcción se pueden abrir. En producción, no.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** cambiar el despliegue a producción.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `pwa-hosting`: ramas con preview y mundos en construcción visibles en ellas.

## Impact

**Compartido** (spec `world-isolation`): `.github/workflows/firebase-deploy-preview.yml` y la lectura de `devOnly` (`import.meta.env.DEV`).

**Rendimiento** (spec `performance`): no afecta.

**Depende de** nada: se puede hacer a la vez que `altas-por-mundo`.
