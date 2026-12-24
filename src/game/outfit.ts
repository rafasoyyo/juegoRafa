/**
 * Lo que Rufo puede ponerse y su catálogo en la tienda. TypeScript puro (sin Phaser). Cada hueco (`Slot`)
 * lleva una sola cosa a la vez. Un complemento nuevo es una entrada de su lista y, salvo los
 * colores, su dibujo `public/assets/svg/<hueco>-<id>.svg` y su línea en `public/assets/LICENSES.md`: la carga, la tienda, lo
 * guardado y el encaje salen de aquí.
 */

/** Encaje en la cabeza: altura de la base del gorro en su caja de 64 y escala en unidades del zorro por unidad del gorro. */
export interface HatFit {
  base: number;
  sx: number;
  sy: number;
}

/** Gorros, en el orden en que salen en la tienda, de menor a mayor precio (en galletas; 0 si se tiene desde el principio). */
const HAT_CATALOG = {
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
} as const satisfies Record<string, { price: number; fit: HatFit }>;

/** Gafas: caja de 64×40 con el centro de los cristales en (18, 20) y (46, 20), a la medida de los ojos del zorro. */
const GLASSES_CATALOG = {
  round: { price: 15 },
  sun: { price: 25 },
  stars: { price: 35 },
  hearts: { price: 45 },
} as const satisfies Record<string, { price: number }>;

/** Capas: caja de 96×60 con el cuello arriba, en el centro. */
const CAPE_CATALOG = {
  red: { price: 40 },
  stars: { price: 60 },
  rainbow: { price: 80 },
} as const satisfies Record<string, { price: number }>;

/** Colores de un pelaje: el del cuerpo y el de los pies. El resto del dibujo no cambia (`ui/fox-colors.ts`). */
export interface FurColors {
  body: number;
  foot: number;
}

/** Pelajes. El primero es el del dibujo original. */
const COLOR_CATALOG = {
  orange: { price: 0, fur: { body: 0xf28c28, foot: 0xb85c10 } },
  cocoa: { price: 20, fur: { body: 0x9c6644, foot: 0x5f3a24 } },
  silver: { price: 30, fur: { body: 0x9aa8bd, foot: 0x5d6b84 } },
  pink: { price: 40, fur: { body: 0xf58fbb, foot: 0xbf4f85 } },
  blue: { price: 50, fur: { body: 0x58a6ee, foot: 0x2a66ad } },
} as const satisfies Record<string, { price: number; fur: FurColors }>;

/** Gorro que se dibuja (todos menos «sin gorro»). */
export type WornHatId = keyof typeof HAT_CATALOG;
export type HatId = WornHatId | 'none';
export type WornGlassesId = keyof typeof GLASSES_CATALOG;
export type GlassesId = WornGlassesId | 'none';

export type WornCapeId = keyof typeof CAPE_CATALOG;
export type CapeId = WornCapeId | 'none';
export type ColorId = keyof typeof COLOR_CATALOG;

/** Lo que lleva puesto. */
export interface Outfit {
  hat: HatId;
  glasses: GlassesId;
  cape: CapeId;
  color: ColorId;
}
export type Slot = keyof Outfit;
export type ItemId = Outfit[Slot];

export const WORN_HATS = Object.keys(HAT_CATALOG) as readonly WornHatId[];
export const WORN_GLASSES = Object.keys(GLASSES_CATALOG) as readonly WornGlassesId[];
export const WORN_CAPES = Object.keys(CAPE_CATALOG) as readonly WornCapeId[];

/** Casillas de la tienda en cada hueco: «sin nada» (salvo en los colores) y todos los complementos. */
export const ITEMS: Readonly<Record<Slot, readonly ItemId[]>> = {
  hat: ['none', ...WORN_HATS],
  glasses: ['none', ...WORN_GLASSES],
  cape: ['none', ...WORN_CAPES],
  color: Object.keys(COLOR_CATALOG) as ColorId[],
};
export const SLOTS = Object.keys(ITEMS) as readonly Slot[];

/** Con lo que empieza un perfil nuevo. */
export const START_OUTFIT: Readonly<Outfit> = { hat: 'cap', glasses: 'none', cape: 'none', color: 'orange' };
/** Rufo sin nada puesto. */
export const PLAIN_OUTFIT: Readonly<Outfit> = { hat: 'none', glasses: 'none', cape: 'none', color: 'orange' };

const PRICES: Readonly<Record<Slot, Readonly<Record<string, { price: number }>>>> = { hat: HAT_CATALOG, glasses: GLASSES_CATALOG, cape: CAPE_CATALOG, color: COLOR_CATALOG };

/** Precio en galletas; 0 si se tiene desde el principio. */
export function itemPrice(slot: Slot, id: ItemId): number {
  return PRICES[slot][id]?.price ?? 0;
}

export function isItem(slot: Slot, id: unknown): id is ItemId {
  return (ITEMS[slot] as readonly unknown[]).includes(id);
}

/** El conjunto `outfit` con `id` en `slot`. */
export function withItem(outfit: Readonly<Outfit>, slot: Slot, id: ItemId): Outfit {
  return { ...outfit, [slot]: id };
}

export function furColors(id: ColorId): FurColors {
  return COLOR_CATALOG[id].fur;
}

export function hatFit(hat: WornHatId): HatFit {
  return HAT_CATALOG[hat].fit;
}
