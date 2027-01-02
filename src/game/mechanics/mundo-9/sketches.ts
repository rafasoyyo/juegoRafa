/**
 * Novedad «Los bocetos» (`docs/MUNDO-9.md`): láminas a tinta en caballetes, entre el paisaje. Al pasar Rufo cada una
 * se pinta de color y suena una nota más aguda; con todas, echan a volar hacia el cuaderno. No dan galletas ni
 * cortan el paso. En el JSON, `"bocetos": [{ "x": 30, "dibujo": 4 }]`. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { ChallengeShape } from '../../levels/challenge-shapes';
import { CHALLENGES } from './shapes';

export interface Sketch {
  x: number;
  /** Cuál de los dibujos, de 1 a `SKETCHES.length`. */
  dibujo: number;
}

/** Casillas a tinta y en color de cada dibujo. */
export const SKETCHES: readonly (readonly [ink: string, color: string])[] = [
  ...['jarra-f', 'copa-f', 'laud-f', 'viola-f', 'silla-f', 'vela-f', 'candil-s', 'pieza-rueda', 'pieza-engranaje', 'pieza-ala', 'pieza-helice', 'pieza-cola'].map((c) => [`${c}-i`, c] as const),
  ['p-1-t-1', 's-1-t-1'],
  ['p-2-r-0', 's-2-r-0'],
  ['p-2-f-1', 's-2-f-1'],
];

/** Medio caballete, en baldosas. */
const HALF = 1;

export const sketches = feature<Sketch[]>({
  parse: (json, read) => {
    const list = read.list(json, 'bocetos', ['x', 'dibujo']);
    list.forEach((s, i) => {
      if (!SKETCHES[s.dibujo - 1]) read.fail(`bocetos[${i}]`, `pide el dibujo ${s.dibujo} (hay ${SKETCHES.length})`);
    });
    return list;
  },
  // Van por detrás de todo: no ocupan sitio.
  zones: () => [],
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((s, i) => {
      const err = (problem: string): void => void errors.push({ where: `bocetos[${i}]`, problem });
      for (const c of level.challenges) {
        const zone = (CHALLENGES as Partial<Record<string, ChallengeShape>>)[c.kind]?.zone(c.x);
        if (zone && s.x + HALF > zone.from && s.x - HALF < zone.to) err(`está en la zona de un reto (${c.kind} en ${c.x})`);
      }
      for (const p of level.spikes) if (s.x + HALF > p.x && s.x - HALF < p.x + p.width) err(`está sobre el foso de ${p.x}`);
      for (const o of [...level.steps, ...level.platforms]) if (s.x + HALF > o.x && s.x - HALF < o.x + o.width) err(`queda tapado por lo que hay en ${o.x}`);
    });
    return errors;
  },
});
