# AGENTS.md

Guía para asistentes de IA que trabajan en juegoRafa. Visión general en [README.md](README.md); propuesta completa en [docs/PROPUESTA.md](docs/PROPUESTA.md) (si algo discrepa, manda la propuesta).

## Qué es

Plataformas 2D web para niños de 4 a 6 años que no leen ni suman. Rufo el zorro, guiado por Lalo el búho. Móvil táctil en horizontal, instalable como PWA. Idioma del proyecto: **español** (código, comentarios, specs y mensajes de commit).

## Restricciones no negociables

1. **Móvil y táctil primero**, horizontal. El teclado es solo para desarrollar.
2. **Nada que el niño deba leer para saber qué hacer**: consignas con dibujo (y voz cuando exista). Los textos para adultos van en el bocadillo de Lalo. Única excepción (Rafael, 24-12-2026): en las pruebas de la bandera, y en las preguntas del castillo que salen de ellas, puede haber cuentas y palabras como contenido de la pregunta desde los 5 años; sumas, restas y primeras palabras a partir del mundo 4, y multiplicaciones, divisiones y frases cortas a partir del 8. Reglas en [docs/PLAN-MUNDOS.md](docs/PLAN-MUNDOS.md).
3. **Sin vidas ni «game over»**. Fallar = rebote suave + pista. Estrellas de 0 a 3 por objetivos (galletas y prueba de la bandera); con 0 se vuelve a empezar la fase, sin pantalla de derrota. El pinchazo solo resta una galleta del nivel (nunca baja de 0).
4. **Sin material de terceros con copyright** (ni Nintendo, ni Mario). Arte propio o CC0, anotado en `public/assets/LICENSES.md` en el mismo commit que lo añade.
5. **Se publica y es para menores**: sin publicidad, sin analítica con identificadores personales, datos mínimos (alias, edad, avatar, progreso), sin enlaces externos ni chat. RGPD (menores de 14) y COPPA (menores de 13).
6. **`src/learning/` es TypeScript puro**: no importa `phaser` ni `firebase`.
7. **Fluido en tablets antiguas** (reglas completas en [openspec/specs/performance/spec.md](openspec/specs/performance/spec.md)): cada nivel cabe en 20 ms de media por fotograma (33 ms en el percentil 95) con la CPU frenada ×4 a 844×390. Los `Graphics` fijos se hornean una vez con `bakeGraphics` o `bakeShape` (`src/game/ui/bake.ts`); solo siguen como `Graphics` los que cambian de forma. En `update`, nada de `Math.random()` para dibujar ni listas u objetos nuevos si se puede evitar; los efectos repetidos usan reserva de objetos. Texturas de 2048 px de lado como mucho y liberadas al cerrar la escena. Física con paso variable (`fixedStep: false`) y sin `roundPixels`. Música con 0,25 s de margen.
8. **Mundos desacoplados** (reglas completas en [openspec/specs/world-isolation/spec.md](openspec/specs/world-isolation/spec.md)): cada mundo se desarrolla en su rama sin tocar a los demás. Todo lo de un mundo va en `content/levels/<id>/` y `src/game/worlds/<id>/`, y se da de alta con una línea en `worlds/registry.ts`; un mundo en construcción lleva `gate.devOnly` en su definición. Fuera de esas carpetas nadie nombra un mundo: lo que cambia de uno a otro es una opción de su `WorldDef`. Cada tipo de reto, enemigo o prueba es una entrada de su registro (`CHALLENGE_SHAPES` y `CHALLENGE_MECHANICS`; `ENEMY_KINDS`, `SPAWNERS`, `REACH` y `ENEMY_VIEWS`; `QUIZ_KINDS`, `QUIZ_GENERATORS`, `GUIDE_TEXT`, `AREAS` y, si tiene vista propia, `QUIZ_VIEWS`); las escenas no comparan tipos uno a uno. Los mundos 4 en adelante dan de alta lo suyo solo en `src/game/mechanics/mundo-N/` y `src/learning/quiz/worlds/mundo-N/`. Lo vigila `src/game/worlds/isolation.test.ts`.

## Comandos

```bash
npm run dev       # Vite con --host (probar en el móvil por la wifi)
npm run build     # tsc --noEmit + vite build
npm test          # Vitest (una pasada)
npm run deploy    # build + Firebase Hosting (juegorafa-edu)
```

Antes de dar un cambio por terminado: `npm test` y `npm run build` deben pasar. Node >= 24.

## Estructura

- `src/main.ts`: configuración de Phaser y lista de escenas.
- `src/game/`: motor. `scenes/` (Boot, Title, Profiles, NewProfile, Map, Level, Quiz, LevelComplete, Wardrobe, Album, Den), `ui/`, `audio/` (sintetizado, sin archivos), `enemies/` (los de los mundos 4 en adelante, con el catálogo de `enemies/motions/`), `challenges/` (retos; los de los mundos 4 en adelante, sobre las piezas de `challenges/pieces/`), `features/` (novedades de nivel), `levels/` (parseo, validación, ambientes, pinchos), `power/` (fresa en `power.ts`; poder de cada mundo en `world-power.ts` y `power-views.ts`), `friends/` (amigos escondidos y sus matas; los dibujos salen de `scripts/make-friends.mjs`), `den/` (muebles de la madriguera), `profile/` (perfiles y progreso en `localStorage`), `worlds/` (definición de cada mundo, registro y `load-world.ts`, que carga las texturas de un mundo al abrirlo y suelta las del anterior; un SVG de un mundo que se vea fuera de él lleva `common: true`), `state.ts`, `config.ts`.
- `src/learning/`: lógica pedagógica pura. `quiz/` tiene un archivo por tipo de prueba (`count`, `compare`, `series`, `shapes`, `share`, `order`, `cable-car`, `tracks`, `balance`, `mirror`…), las cuentas y la lectura de la tercera pregunta desde el mundo 4 (`sums`, `words` y sus límites en `skills`), el catálogo, la adaptación por edad y los generadores con semilla (`rng.ts`). `scoring.ts` calcula estrellas.
- `content/levels/<mundo>/nivel-N.json`: los recorridos de cada mundo (ambiente, longitud, bloques, escalones, plataformas, pinchos); el mundo 1 está en `arcoiris/`. Se validan con `src/game/levels/validate.ts` y las tablas de su mundo (`src/game/worlds/worlds.test.ts`).
- `src/game/worlds/`: cada mundo en su carpeta (`arcoiris/index.ts`) con sus niveles, prueba de la bandera por nivel, enemigos, reglas de diseño, mapa y botón del selector; `registry.ts` los ordena. Un nivel se identifica por mundo y número, y el progreso se guarda por mundo.
- `public/`: SVG, fuentes e iconos. `scripts/make-icons.mjs` genera los iconos.
- `scripts/version.mjs`: pone el número de versión en los workflows de `.github/workflows/`.
- `openspec/`: specs vigentes (`specs/`), cambios en curso y archivados (`changes/`).

## Convenciones

- TypeScript `strict`, con `noUncheckedIndexedAccess`: no asumas que un índice existe.
- Pruebas junto al código (`foo.ts` → `foo.test.ts`). La lógica de `learning/` y de reglas de niveles se prueba sin Phaser; las escenas solo se verifican a mano.
- Alto lógico fijo de 720 px; el ancho se adapta entre 4:3 y 21:9 (`fitWidth`). Controles táctiles de al menos 96 px.
- Estilo vectorial plano y redondeado, sin contornos negros. Paleta en `openspec/specs/visual-style/spec.md`. Tipografía Baloo 2 local.
- Contenido como datos: un nivel o reto nuevo se añade en JSON o en un generador de `learning/`, sin tocar el motor.
- Mundos independientes: un mundo nuevo es una carpeta `content/levels/<id>/`, una definición `src/game/worlds/<id>/index.ts` y una línea en `worlds/registry.ts` (quitando su hueco de `UPCOMING`); mientras está en construcción, `gate.devOnly: true` en su definición. Al publicarlo necesita sus amigos (`friends`) y su poder (`power`), sin repetir los de otro mundo. Nada del motor debe preguntar en qué mundo está: lo que cambie de un mundo a otro va en su `WorldDef`.
- Los generadores de pruebas reciben una semilla para que las pruebas sean deterministas.
- No cambies a mano la versión de `package.json`: la pone el despliegue. Si un cambio se nota al jugar, apúntalo en «Próxima versión» de `CHANGELOG.md`.
- No metas dependencias nuevas sin necesidad: el juego debe seguir cargando ligero en tablets antiguas.

## Flujo con OpenSpec

Cambios no triviales (comportamiento nuevo o modificado) siguen OpenSpec:

1. `openspec-explore`: pensar y aclarar requisitos.
2. `openspec-propose`: crea `proposal`, `design`, `specs` (delta) y `tasks` en `openspec/changes/<nombre>/`.
3. `openspec-apply-change`: implementar las tareas.
4. `openspec-sync-specs` y `openspec-archive-change`: pasar los deltas a `openspec/specs/` y archivar.

Reglas de `openspec/config.yaml`: artefactos en español, encabezados estructurales y SHALL/MUST en inglés, cada tarea acaba con una verificación concreta, ningún requisito exige leer al niño para saber qué hacer. Los arreglos pequeños (typos, ajustes de valores) no necesitan cambio formal.

## Qué no hacer

- No añadir vidas, pantallas de derrota ni textos obligatorios para el niño. Las 0 estrellas solo llevan a la pantalla de ánimo para volver a empezar.
- No importar Phaser o Firebase en `src/learning/`.
- No subir recursos sin licencia registrada ni claves o `.env` (están ignorados).
- No tocar `dist/` ni `.firebase/` (generados).
- No sincronizar datos del niño fuera del dispositivo sin consentimiento del tutor (pendiente de la fase 3).

## Estado

Versión actual en `package.json` (ver [CHANGELOG.md](CHANGELOG.md)). Hecho: esqueleto y despliegue, mundos 1 a 6 (12 niveles y castillo cada uno) con mapa, retos, enemigos, pinchos, fresa y pruebas de la bandera, galletas y tienda, perfiles locales, audio sintetizado. El mundo 8 está hecho y oculto (`devOnly`) hasta que esté el 7. Pendiente: Auth y Firestore, panel de padres, voz grabada, mundo 7 y del 9 en adelante.

Plan de los mundos 4 a 12 (aprobado): [docs/PLAN-MUNDOS.md](docs/PLAN-MUNDOS.md).

Documentos de los mundos hechos: el tema del mundo 1, «El camino del arcoíris» ([docs/MUNDO-1.md](docs/MUNDO-1.md)), el mundo 2, «El río de los números» ([docs/MUNDO-2.md](docs/MUNDO-2.md)), y el mundo 3, «La isla de los dinosaurios» ([docs/MUNDO-3.md](docs/MUNDO-3.md)). Esos documentos mandan sobre las specs en lo suyo; cada `openspec-propose` que los toque parte de ellos.
