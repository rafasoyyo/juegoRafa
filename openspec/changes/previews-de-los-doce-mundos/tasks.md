# Tasks

## 1. Previews

- [ ] 1.1 Comprobar el límite de canales del proyecto y cuántos hay en uso. Verificar anotándolo en la PR.
- [ ] 1.2 Ramas `mundo6` a `mundo12` en las dos listas del workflow. Verificar con un merge en una de ellas: aparece su URL.
- [x] 1.3 `VITE_DRAFT_WORLDS` en el workflow y en la lectura de `devOnly`. Verificar con `npx vitest run src/game/worlds/access.test.ts` y compilando con y sin ella.

## 2. Comprobación

- [x] 2.1 `npm test` y `npm run build` pasan, y los mundos 1 a 3 se juegan igual: un nivel de cada uno a 844×390, comparado con una captura de antes.
