/**
 * Catálogo de gorros de la tienda. TypeScript puro (sin Phaser). Un gorro nuevo es una entrada de `CATALOG`,
 * su dibujo `public/assets/svg/hat-<id>.svg` (caja de 64) y su línea en `public/assets/LICENSES.md`: la carga,
 * la tienda, lo guardado y el encaje en la cabeza salen de aquí.
 */

/** Encaje en la cabeza: altura de la base del gorro en su caja de 64 y escala en unidades del zorro por unidad del gorro. */
export interface HatFit {
  base: number;
  sx: number;
  sy: number;
}

interface HatEntry {
  /** Precio en galletas; 0 si se tiene desde el principio. */
  price: number;
  fit: HatFit;
}

/** En el orden en que salen en la tienda, de menor a mayor precio. */
const CATALOG = {
  cap: { price: 0, fit: { base: 46, sx: 1.45, sy: 0.85 } },
  wool: { price: 10, fit: { base: 52, sx: 1.4, sy: 0.9 } },
  party: { price: 15, fit: { base: 54, sx: 1.0, sy: 0.9 } },
  helmet: { price: 20, fit: { base: 51, sx: 1.35, sy: 0.85 } },
  crown: { price: 30, fit: { base: 54, sx: 1.1, sy: 1.0 } },
  flowers: { price: 30, fit: { base: 50, sx: 1.25, sy: 1.0 } },
  straw: { price: 35, fit: { base: 51, sx: 1.4, sy: 0.9 } },
  captain: { price: 40, fit: { base: 52, sx: 1.25, sy: 0.9 } },
  egg: { price: 45, fit: { base: 50, sx: 1.3, sy: 0.85 } },
  chef: { price: 50, fit: { base: 53, sx: 1.25, sy: 0.95 } },
  wizard: { price: 60, fit: { base: 52, sx: 1.3, sy: 1.0 } },
} as const satisfies Record<string, HatEntry>;

/** Gorro que se dibuja (todos menos «sin gorro»). */
export type WornHatId = keyof typeof CATALOG;
export type HatId = WornHatId | 'none';

/** Los gorros con dibujo. */
export const WORN_HATS = Object.keys(CATALOG) as readonly WornHatId[];
/** Casillas de la tienda: «sin gorro» y todos los gorros. */
export const HATS: readonly HatId[] = ['none', ...WORN_HATS];

export function hatPrice(hat: HatId): number {
  return hat === 'none' ? 0 : CATALOG[hat].price;
}

export function hatFit(hat: WornHatId): HatFit {
  return CATALOG[hat].fit;
}
