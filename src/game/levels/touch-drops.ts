/**
 * Qué suelta cada cosa del paisaje al tocarla (spec `touch-reactions`). Los dibujos propios de un mundo lo dicen
 * en su alta (`SvgAsset.drop`); lo que no diga nada suelta hojitas del color del paisaje. TypeScript puro.
 */

import { WORLD_SVGS } from '../mechanics/data';

export type DropShape = 'leaf' | 'round' | 'fruit' | 'drop' | 'star';

export interface TouchDrop {
  shape: DropShape;
  colors: readonly number[];
  size: number;
  count: number;
}

export const TOUCH_DROPS = {
  apples: { shape: 'fruit', colors: [0xff6b5e, 0xf0503f], size: 26, count: 3 },
  coconuts: { shape: 'round', colors: [0x8a5a34, 0x74492a], size: 30, count: 2 },
  dates: { shape: 'fruit', colors: [0x9a4f2a, 0x7d3b1e, 0xb5652f], size: 22, count: 5 },
  'dry-leaves': { shape: 'leaf', colors: [0xf28c28, 0xe0553f, 0xf7c15c], size: 24, count: 6 },
  'green-leaves': { shape: 'leaf', colors: [0x5cc46b, 0x3fa652, 0x8fd893], size: 24, count: 5 },
  petals: { shape: 'leaf', colors: [0xff9ec4, 0xffd23f, 0xffffff], size: 20, count: 6 },
  water: { shape: 'drop', colors: [0x7fc8f5, 0xa9dcfa], size: 20, count: 6 },
  snow: { shape: 'round', colors: [0xffffff, 0xe6f1fb], size: 20, count: 6 },
  pebbles: { shape: 'round', colors: [0xb9a98c, 0x94836a, 0xd6c8ac], size: 16, count: 5 },
  sparks: { shape: 'star', colors: [0xffe48a, 0xffffff, 0xffb45c], size: 30, count: 6 },
  notes: { shape: 'star', colors: [0xb48cf2, 0x8fd3ff, 0xff9ec4], size: 30, count: 5 },
} as const satisfies Record<string, TouchDrop>;

export type TouchDropId = keyof typeof TOUCH_DROPS;

const COMMON: Readonly<Record<string, TouchDropId>> = {
  cloud: 'water',
  'decor-tree': 'apples',
  'decor-tree-autumn': 'dry-leaves',
  'decor-palm': 'coconuts',
  'decor-leaf': 'green-leaves',
  'decor-vine': 'green-leaves',
  'decor-fern': 'green-leaves',
  'decor-flowers': 'petals',
  'decor-pine-snow': 'snow',
  'decor-peak': 'snow',
  'decor-cactus': 'petals',
  'decor-column': 'pebbles',
  'decor-basalt': 'pebbles',
  'decor-crystal': 'notes',
  'decor-geyser': 'water',
  'decor-burrow': 'green-leaves',
  'decor-sun': 'sparks',
  'decor-moon': 'sparks',
};

const OWN = new Map(WORLD_SVGS.filter((a) => a.drop).map((a) => [a.key ?? a.file, a.drop!]));

/** Lo que suelta una textura del paisaje, o `undefined` si no lo dice (hojitas del paisaje). */
export function dropFor(texture: string): TouchDrop | undefined {
  const id = OWN.get(texture) ?? COMMON[texture];
  return id && TOUCH_DROPS[id];
}
