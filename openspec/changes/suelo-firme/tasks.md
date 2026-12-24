# Tasks

## 1. Física

- [ ] 1.1 Reparto del fotograma en pasos cortos en `src/game/physics-steps.ts`. Verificar con `npm test` (`physics-steps.test.ts`) que los pasos suman el fotograma, que a 60 Hz es uno solo y que ninguno pasa del grosor de una plataforma.
- [ ] 1.2 `LevelScene` avanza la física con ese reparto. Verificar en el navegador a 844×390 que Rufo acaba de pie en el suelo y en una plataforma con parones de 16 a 1 000 ms, y que el salto alcanza la misma altura que antes a 60 Hz.

## 2. Cierre

- [ ] 2.1 `npm test` y `npm run build` pasan.
