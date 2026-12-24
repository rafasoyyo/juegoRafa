# Proposal

## Why

El juego ya tiene tres mundos completos y merece su primera versión con número, la 1.0.0. Hoy no hay forma de saber qué versión tiene instalada cada tablet, y el selector del mapa anuncia todavía las letras (`Aa`) como mundo 4, cuando el mundo 4 es la prehistoria.

## What Changes

- **Versión 1.0.0** en `package.json`, con un `CHANGELOG.md` que cuenta lo que incluye.
- **El número de versión se ve en la pantalla de inicio**, pequeño y en una esquina, para el adulto. Solo cifras y puntos.
- **El cuarto botón del selector pasa de `Aa` a una hoguera**, la entrada a la prehistoria. Sigue temblando al tocarlo, porque ese mundo aún no existe.
- README, propuesta y guías al día con los mundos 2 y 3.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): un texto fijo en la pantalla de inicio y un icono más en el mapa, sin trabajo por fotograma. No afecta a los niveles.

Aislamiento (spec `world-isolation`): el botón del mundo que aún no existe está en `worlds/registry.ts`, y su icono se carga en `BootScene`, como los demás. Ninguna escena nombra un mundo.

**Fuera de alcance:** el mundo 4, avisar de versiones nuevas dentro del juego y desplegar a producción.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `world-map`: el cuarto botón del selector es la prehistoria.
- `visual-style`: `Aa` deja de ser símbolo de un mundo.
- `pwa-hosting`: requisito nuevo de versión visible.

## Impact

- `package.json`, `package-lock.json`, `vite.config.ts`, `src/env.d.ts` (nuevo), `src/game/config.ts`, `TitleScene`, `BootScene`, `worlds/registry.ts` y su prueba.
- `public/assets/svg/icon-campfire.svg` (nuevo) y `public/assets/LICENSES.md`.
- `CHANGELOG.md` (nuevo), `README.md`, `AGENTS.md`, `docs/PROPUESTA.md`, `docs/MUNDO-2.md` y `openspec/config.yaml`.
