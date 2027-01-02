# Tasks

## 1. Reglas

- [x] 1.1 `openAll` y estado `open` en `state.ts` y `worldAccess`. Verificar con `npx vitest run src/game/state.test.ts src/game/worlds/access.test.ts`.
- [x] 1.2 La marca no se guarda y sobrevive al cambio de perfil. Verificar con `npx vitest run src/game/profile`.
- [x] 1.3 Cuenta de toques seguidos en `ui/tap-run.ts`. Verificar con `npx vitest run src/game/ui/tap-run.test.ts`.

## 2. Pantallas

- [x] 2.1 Gesto, aviso y candado abierto en la pantalla de inicio, con el icono anotado en `public/assets/LICENSES.md`. Verificar a 844×390 que 7 toques abren el aviso y que uno solo no cambia de pantalla.
- [x] 2.2 Niveles abiertos en el mapa. Verificar a 844×390 que se abren un nivel, un castillo y un mundo que tenían candado, y que al recargar vuelven los candados.

## 3. Cierre

- [x] 3.1 `CHANGELOG.md`. Verificar que está en «Próxima versión».
- [x] 3.2 `npm test` y `npm run build` pasan.
