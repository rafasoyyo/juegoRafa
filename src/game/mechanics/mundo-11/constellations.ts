/**
 * Novedad «Constelaciones del camino» (`docs/MUNDO-11.md`, «Decisiones»): estrellas apagadas que cuelgan cerca del
 * suelo. Al pasar saltando se encienden, cada una con su nota, y juntas dibujan una figura. Solo se ven y se oyen: no dan
 * galletas ni cortan el paso. En el JSON, `"constelaciones": [{ "x": 40, "forma": 1 }]`, con el borde izquierdo en
 * baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';
import { TILE } from '../../levels/types';

export interface PathStars {
  x: number;
  forma: number;
}

type Point = readonly [dx: number, up: number];
export interface Shape {
  /** Baldosas desde la izquierda, y altura entre la más baja (0) y la más alta (1). */
  stars: readonly Point[];
  edges: readonly (readonly [number, number])[];
}

/** Ancho de todas, en baldosas. */
export const SHAPE_W = 4.4;
export const SHAPES: readonly Shape[] = [
  // Cohete.
  { stars: [[0.4, 0], [1.1, 0.6], [2.2, 1], [3.3, 0.6], [4, 0]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]] },
  // Casa.
  { stars: [[0.5, 0], [0.5, 0.6], [2.2, 1], [3.9, 0.6], [3.9, 0]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3]] },
  // Pez.
  { stars: [[0.3, 0.05], [0.3, 0.85], [1.5, 0.45], [3, 1], [4.1, 0.45], [3, 0]], edges: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [5, 2]] },
  // Barco.
  { stars: [[0.3, 0.25], [1.1, 0], [2.2, 1], [3.3, 0], [4.1, 0.25]], edges: [[0, 1], [1, 3], [3, 4], [4, 0], [2, 1], [2, 3]] },
  // Corona.
  { stars: [[0.4, 0.8], [1.2, 0.1], [2.2, 1], [3.2, 0.1], [4, 0.8]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]] },
  // Cometa de papel.
  { stars: [[0.3, 0], [1.4, 0.35], [2.5, 0.05], [3.1, 1], [4.1, 0.5]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2], [1, 3]] },
];

/** Alturas sobre el suelo, en px: de pie no se tocan; con el salto de siempre, todas. */
const LOW = 132;
const HIGH = 236;
/** Lo cerca que hay que pasar. */
export const TOUCH = 44;
export const heightOf = (up: number): number => LOW + up * (HIGH - LOW);
export const xOf = (c: PathStars, dx: number): number => (c.x + dx) * TILE;

export const constellations = feature<PathStars[]>({
  parse: (json, read) => read.list(json, 'constelaciones', ['x', 'forma']),
  zones: (data) => data.map((c, i) => ({ name: `constelaciones[${i}]`, from: c.x, to: c.x + SHAPE_W })),
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((c, i) => {
      const err = (problem: string): void => void errors.push({ where: `constelaciones[${i}]`, problem });
      if (!SHAPES[c.forma - 1]) err(`tiene la forma ${c.forma} (de 1 a ${SHAPES.length})`);
      const hits = (a: number, b: number): boolean => a < c.x + SHAPE_W && b > c.x;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está sobre el escalón de ${s.x}`);
      for (const z of level.spikes) if (hits(z.x - 0.5, z.x + z.width + 0.5)) err(`está junto al foso de ${z.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`choca con el bloque de ${b.x}`);
    });
    return errors;
  },
  seconds: (data) => ({ fast: 0, calm: 3 * data.length }),
});
