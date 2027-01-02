/**
 * Muebles de la madriguera de Rufo y lo que se hace con ellos (spec `fox-den`). Cada hueco lleva un mueble a la
 * vez. Uno nuevo es una entrada de su lista, su dibujo `public/assets/svg/den/<hueco>-<id>.svg` (las paredes se
 * pintan por código) y su línea en `LICENSES.md`. TypeScript puro (sin Phaser).
 */

/** Precio en galletas de cada mueble, de menor a mayor; 0 si se tiene desde el principio. */
const CATALOG = {
  wall: { earth: 0, stars: 20, stripes: 30, rainbow: 45 },
  rug: { round: 10, leaf: 20, flower: 30 },
  bed: { basket: 20, log: 35, cloud: 50 },
  lamp: { candle: 10, mushroom: 25, moon: 40 },
  plant: { fern: 10, cactus: 15, sunflower: 25 },
  toy: { ball: 10, drum: 25, blocks: 30 },
} as const satisfies Record<string, Record<string, number>>;

export type DenSlot = keyof typeof CATALOG;
export const DEN_SLOTS = Object.keys(CATALOG) as readonly DenSlot[];

/** Hueco vacío. La pared siempre lleva algo. */
export const NOTHING = 'none';

export interface Den {
  owned: Record<DenSlot, Set<string>>;
  placed: Record<DenSlot, string>;
}

const PRICES: Readonly<Record<DenSlot, Readonly<Record<string, number>>>> = CATALOG;

/** Muebles de un hueco, en el orden en que se enseñan. */
export function denItems(slot: DenSlot): string[] {
  const items = Object.keys(PRICES[slot]);
  return slot === 'wall' ? items : [NOTHING, ...items];
}

export function denPrice(slot: DenSlot, id: string): number {
  return PRICES[slot][id] ?? 0;
}

export function isDenItem(slot: DenSlot, id: unknown): id is string {
  return typeof id === 'string' && denItems(slot).includes(id);
}

export function createDen(): Den {
  const each = <T>(of: (slot: DenSlot) => T): Record<DenSlot, T> => Object.fromEntries(DEN_SLOTS.map((s) => [s, of(s)])) as Record<DenSlot, T>;
  return {
    owned: each((slot) => new Set(denItems(slot).filter((id) => denPrice(slot, id) === 0))),
    placed: each((slot) => denItems(slot)[0]!),
  };
}

/** Coloca un mueble conseguido. Devuelve `false`, sin cambiar nada, si no lo tiene. */
export function placeItem(den: Den, slot: DenSlot, id: string): boolean {
  if (!isDenItem(slot, id) || !den.owned[slot].has(id)) return false;
  den.placed[slot] = id;
  return true;
}

/**
 * Compra (si hace falta) y coloca un mueble. Devuelve `false`, sin cambiar nada, si no hay galletas suficientes.
 * `purse` es quien lleva las galletas: el estado del juego.
 */
export function buyDenItem(purse: { cookies: number; den: Den }, slot: DenSlot, id: string): boolean {
  if (!isDenItem(slot, id)) return false;
  const { den } = purse;
  if (!den.owned[slot].has(id)) {
    const price = denPrice(slot, id);
    if (purse.cookies < price) return false;
    purse.cookies -= price;
    den.owned[slot].add(id);
  }
  return placeItem(den, slot, id);
}
