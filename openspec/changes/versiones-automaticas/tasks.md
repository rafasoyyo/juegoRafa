# Tasks

## 1. Número

- [x] 1.1 `scripts/version.mjs`: número siguiente, número de preview y paso de las novedades en el CHANGELOG. Verificar con `npx vitest run scripts/version.test.mjs`.
- [x] 1.2 Apartado «Próxima versión» en `CHANGELOG.md`, y README y AGENTS al día. Verificar con la misma prueba, que comprueba el apartado.

## 2. Workflows

- [x] 2.1 Preview con su número. Verificar compilando tras `node scripts/version.mjs preview mundo12 1234` y mirando la esquina de la pantalla de inicio a 844×390.
- [x] 2.2 Producción con número, etiqueta, versión de GitHub y registro en `dev`. Verificar ejecutando sus pasos de Git contra un repositorio local de prueba.

## 3. Cierre

- [x] 3.1 `npm test` y `npm run build` pasan.
- [ ] 3.2 Tras fusionar en `dev`, comprobar en su preview que se ve el número nuevo.
- [ ] 3.3 En la primera publicación, comprobar la etiqueta, la versión de GitHub y el commit de `dev`.
