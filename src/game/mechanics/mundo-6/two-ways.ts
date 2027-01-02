/**
 * Novedad «Dos caminos a la vez» (`docs/MUNDO-6.md`): una escalera de piedra sube al acueducto y, por debajo, sigue
 * la calzada. Los dos llegan al mismo sitio y de arriba se puede bajar en cualquier hueco. Los bloques «?» van por
 * parejas, uno en cada camino: al golpear uno se apaga el otro, y la pareja cuenta una vez. En el JSON,
 * `"caminos": [{ "inicio": 30, "fin": 49, "arriba": [36, 42.6], "abajo": [39.3, 45.9] }]`, en baldosas: el `x` de los
 * bloques de cada piso, que están también en `blocks`; la escalera son dos `steps` y el acueducto, las `platforms`.
 * TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { JumpProfile } from '../../levels/jump';
import { TILE, type LevelData } from '../../levels/types';

export interface TwoWays {
  inicio: number;
  fin: number;
  /** Centro de los bloques de cada camino; el `i` de uno es la pareja del `i` del otro. */
  arriba: number[];
  abajo: number[];
}

/** Escalera: un escalón de un peldaño y otro de dos, de este ancho cada uno. */
export const STAIR_W = 2;
/** Alto del acueducto, en baldosas: por debajo cabe un bloque, y por encima, otro sin llegar al HUD. */
export const DECK_H = 2.85;
/** Huecos del acueducto: se saltan andando y se cabe de sobra al bajar. */
export const DECK_GAP = { min: 2, max: 3 } as const;
/** Lo que se tarda en elegir, en segundos. */
const CALM = 2;
/** Y lo que la estimación cuenta por cada bloque (`CALM_SECONDS.block`; importarlo cerraría un ciclo). */
const BLOCK_CALM = 2.5;

const isList = (v: unknown): v is number[] => Array.isArray(v) && v.every((n) => typeof n === 'number' && Number.isFinite(n));
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;

/** Salto desde lo alto de la escalera o del acueducto: `jumpAt` se pregunta en cada fotograma, así que se guarda. */
const raised = new WeakMap<Readonly<JumpProfile>, JumpProfile>();
function fromDeck(jump: Readonly<JumpProfile>): JumpProfile {
  let out = raised.get(jump);
  if (!out) raised.set(jump, (out = { ...jump, rise: jump.rise + DECK_H * TILE }));
  return out;
}

/** Índice en `blocks` del bloque que está en `x`, o −1. */
export const blockAt = (blocks: readonly { x: number }[], x: number, unit = 1): number => blocks.findIndex((b) => near(b.x / unit, x));

const inside = (w: TwoWays, x: number): boolean => x >= w.inicio && x <= w.fin;

export const twoWays = feature<TwoWays[]>({
  parse(json, read) {
    const ends = read.list(json, 'caminos', ['inicio', 'fin']);
    return ends.map((e, i) => {
      const { arriba, abajo } = (json as Record<string, unknown>[])[i]!;
      if (!isList(arriba)) return read.fail(`caminos[${i}].arriba`, 'no es una lista de números');
      if (!isList(abajo)) return read.fail(`caminos[${i}].abajo`, 'no es una lista de números');
      return { ...e, arriba, abajo };
    });
  },
  zones: (data) => data.map((w, i) => ({ name: `caminos[${i}]`, from: w.inicio - 1, to: w.fin + 1 })),
  // El salto es el de siempre; se llega más alto porque se despega desde la escalera o desde el acueducto.
  jumpAt(data, x, jump) {
    for (const w of data) if (inside(w, x)) return fromDeck(jump);
    return jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((w, i) => {
      const err = (problem: string): void => void errors.push({ where: `caminos[${i}]`, problem });
      if (w.fin <= w.inicio) return err('acaba antes de empezar');
      const decks = level.platforms.filter((p) => p.x + p.width > w.inicio && p.x < w.fin).sort((a, b) => a.x - b.x);
      const steps = level.steps.filter((s) => s.x + s.width > w.inicio && s.x < w.fin).sort((a, b) => a.x - b.x);
      const stairs = steps.length === 2 && steps.every((s, k) => s.height === k + 1 && near(s.width, STAIR_W) && near(s.x, w.inicio + k * STAIR_W));
      if (!stairs) err(`no empieza con su escalera (un escalón de 1 peldaño y otro de 2, de ${STAIR_W} baldosas, y ninguno más)`);
      if (decks.length === 0 || !near(decks[0]!.x, w.inicio + 2 * STAIR_W)) err('el acueducto no empieza donde acaba la escalera');
      if (!decks.every((p) => near(p.height, DECK_H))) err(`el acueducto debe ir a ${DECK_H} baldosas de alto`);
      const last = decks[decks.length - 1];
      if (last && !near(last.x + last.width, w.fin)) err('el acueducto no llega hasta el final');
      for (let k = 1; k < decks.length; k++) {
        const gap = decks[k]!.x - decks[k - 1]!.x - decks[k - 1]!.width;
        if (gap < DECK_GAP.min - 1e-6 || gap > DECK_GAP.max + 1e-6) err(`deja un hueco de ${Math.round(gap * 100) / 100} baldosas en el acueducto (entre ${DECK_GAP.min} y ${DECK_GAP.max})`);
      }
      if (w.arriba.length === 0 || w.arriba.length !== w.abajo.length) err('los bloques van por parejas: los mismos arriba que abajo');
      const overDeck = (x: number): boolean => decks.some((p) => x > p.x && x < p.x + p.width);
      for (const x of w.arriba) if (blockAt(level.blocks, x) < 0 || !overDeck(x)) err(`el bloque de arriba en ${x} no está en «blocks» sobre el acueducto`);
      for (const x of w.abajo) if (blockAt(level.blocks, x) < 0 || overDeck(x)) err(`el bloque de abajo en ${x} no está en «blocks» en un hueco del acueducto`);
      const paired = new Set([...w.arriba, ...w.abajo]);
      for (const b of level.blocks) if (inside(w, b.x) && ![...paired].some((x) => near(x, b.x))) err(`tiene un bloque sin pareja en ${b.x}`);
      for (const z of level.spikes) if (z.x < w.fin + 1 && z.x + z.width > w.inicio - 1) err(`tiene un foso en ${z.x}`);
    });
    return errors;
  },
  // De cada pareja solo se golpea un bloque.
  seconds: (data) => ({ fast: 0, calm: data.reduce((n, w) => n + CALM - BLOCK_CALM * w.abajo.length, 0) }),
  blocksTotal: (data, level: LevelData) => level.blocks.length - data.reduce((n, w) => n + w.abajo.length, 0),
});
