# Design

## Context

Los gorros estaban repartidos en cuatro sitios: ids y precios en `state.ts`, encaje en `characters.ts` y carga en `BootScene`.

## Goals / Non-Goals

**Goals:** que añadir un gorro sea una entrada de datos y un dibujo.

**Non-Goals:** un catálogo general para gafas, capas y colores: cada uno se dibuja de otra manera y se verá en su paso.

## Decisions

1. **Un solo catálogo**, `src/game/hats.ts`, con precio y encaje. De él salen la carga, la tienda y la validación de lo guardado. Una prueba comprueba que cada gorro tiene dibujo y licencia.
2. **Los ids que había no cambian**, así que no hace falta migrar perfiles.
3. **Columnas según el ancho** (`shopGrid`, puro y con prueba): en un móvil alargado caben los 12 en una página; en una tableta 4:3, 6 por página. La tienda se abre en la página del gorro puesto.
4. **El aviso es dibujo y movimiento**, sin número ni texto, y cada 2,4 s para no distraer.

## Risks / Trade-offs

- [El aviso sigue mientras el niño ahorra para un gorro más caro] → es suave y no tapa nada.
