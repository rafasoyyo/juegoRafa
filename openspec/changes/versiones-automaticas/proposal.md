# Proposal

## Why

El número de versión se sube a mano, y la etiqueta y la versión de GitHub también. Además, todas las previews enseñan el mismo «1.0.0» que el juego publicado, así que en una tablet no se sabe qué se está probando.

## What Changes

- **Previews:** cada una lleva la versión de su rama, el nombre de la rama y un contador (`1.0.0-mundo4.57`), sin commits.
- **Producción:** se sigue lanzando a mano desde `main`. Al lanzarla se elige `mayor`, `minor` o `patch`, y el número se pone solo en `package.json`, `package-lock.json` y el `CHANGELOG.md`.
- Tras publicar se crean la etiqueta y la versión de GitHub, y `dev` recibe el número y el CHANGELOG.
- El `CHANGELOG.md` tiene un apartado «Próxima versión» donde cada PR apunta lo suyo. Si está vacío, no se publica.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta; el número sigue siendo un texto fijo en la pantalla de inicio.

Aislamiento (spec `world-isolation`): no toca `src/` ni las carpetas de los mundos.

**Fuera de alcance:** desplegar a producción automáticamente y avisar de versiones nuevas dentro del juego.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `pwa-hosting`: número automático en previews y producción, y número de preview en la pantalla de inicio.

## Impact

- `scripts/version.mjs` y su prueba (nuevos), los dos workflows de `.github/workflows/`, `CHANGELOG.md`, `README.md` y `AGENTS.md`.
