/** Reparto de la rejilla de la tienda en columnas y páginas. TypeScript puro (sin Phaser). */

export const SHOP_ROWS = 2;
export const SHOP_GAP = 20;
const MIN_CELL_W = 150;
const MAX_CELL_W = 200;
const MIN_COLS = 3;
const MAX_COLS = 6;

export interface ShopGrid {
  cols: number;
  cellW: number;
  perPage: number;
  pages: number;
}

/** Tantas columnas como quepan en `avail` px (entre 3 y 6) y las páginas que hagan falta para `count` casillas. */
export function shopGrid(avail: number, count: number): ShopGrid {
  const cols = Math.max(MIN_COLS, Math.min(MAX_COLS, Math.floor((avail + SHOP_GAP) / (MIN_CELL_W + SHOP_GAP))));
  const cellW = Math.min(MAX_CELL_W, Math.floor((avail - SHOP_GAP * (cols - 1)) / cols));
  const perPage = cols * SHOP_ROWS;
  return { cols, cellW, perPage, pages: Math.max(1, Math.ceil(count / perPage)) };
}
