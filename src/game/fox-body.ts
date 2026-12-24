/**
 * Caja física de Rufo, siempre del mismo tamaño aunque su dibujo se estire al saltar o se aplaste al
 * aterrizar. Phaser escala el cuerpo con el sprite: al aterrizar pegado a una pared, la caja se ensanchaba
 * de golpe, quedaba metida en ella y dejaba de chocar. TypeScript puro.
 */

/** Ancho y alto de la caja, en px. */
export const FOX_BODY = { width: 56, height: 87 } as const;
/** Esquina superior izquierda de la caja respecto al punto de apoyo del sprite (centro de su base), en px. */
const FROM_ORIGIN = { x: -28, y: -90 } as const;

/**
 * Tamaño y desplazamiento que hay que dar al cuerpo de Phaser para que, con el sprite a escala (`sx`,
 * `sy`), la caja quede como `FOX_BODY`. `originX` y `originY` son el punto de apoyo en px de la textura.
 */
export function foxBodyFit(sx: number, sy: number, originX: number, originY: number): { width: number; height: number; offsetX: number; offsetY: number } {
  return {
    width: FOX_BODY.width / sx,
    height: FOX_BODY.height / sy,
    offsetX: originX + FROM_ORIGIN.x / sx,
    offsetY: originY + FROM_ORIGIN.y / sy,
  };
}
