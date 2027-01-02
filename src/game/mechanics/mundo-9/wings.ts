/**
 * Novedad «Planear con alas de tela» (`docs/MUNDO-9.md`): entre dos percheros, con el salto pulsado, Rufo cae despacio
 * y el aire caliente de los fosos lo sube. Las páginas que coge vuelan con él hechas pájaros de papel. En el JSON,
 * `"alas": [{ "inicio": 60, "fin": 88 }]`, en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { ChallengeShape } from '../../levels/challenge-shapes';
import type { JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';
import { CHALLENGES } from './shapes';

export interface WingRun {
  inicio: number;
  fin: number;
}

/** Caída planeando y subida en el aire caliente, en px/s, y altura de los pies a la que ya no sube más. */
export const GLIDE_FALL = 130;
export const DRAUGHT_RISE = 210;
export const DRAUGHT_TOP = 250;
/** Del perchero a la zona del reto siguiente, en baldosas: ni con la fresa, planeando hasta el final, se llega. */
export const RACK_CLEAR = 8;
/** Tramo más corto: que dé tiempo a volar. */
const MIN_RUN = 14;
/** Foso desde el que sale aire caliente, en baldosas. */
export const DRAUGHT_FROM = 2.5;
/** Una página se coge a esta distancia del centro de Rufo. */
export const PAGE_REACH = { x: 46, y: 62 } as const;

/** Página al vuelo: su sitio en px y la altura de su centro sobre el suelo. */
export interface Page {
  x: number;
  up: number;
}

const inside = (r: WingRun, x: number): boolean => x >= r.inicio && x <= r.fin;

/** `jumpAt` se pregunta en cada fotograma: el salto con alas se guarda. */
const winged = new WeakMap<Readonly<JumpProfile>, JumpProfile>();
function withWings(jump: Readonly<JumpProfile>): JumpProfile {
  let out = winged.get(jump);
  if (!out) winged.set(jump, (out = { ...jump, maxFall: GLIDE_FALL }));
  return out;
}

/** ¿Hay aire caliente en `x` (baldosas)? Sale del centro de los fosos anchos del tramo. */
export const draughtAt = (runs: readonly WingRun[], pits: readonly { x: number; width: number }[], x: number): boolean =>
  pits.some((p) => p.width >= DRAUGHT_FROM && x > p.x + 0.3 && x < p.x + p.width - 0.3 && runs.some((r) => inside(r, p.x)));

/**
 * Velocidad vertical planeando, o `undefined` si no se planea: solo con el salto pulsado. `rising` es si hay aire
 * caliente, y `feet`, la altura de los pies sobre el suelo.
 */
export function glide(vy: number, held: boolean, rising: boolean, feet: number): number | undefined {
  if (!held) return undefined;
  // Arriba del todo el aire se queda sin fuerza: no se sale de la pantalla.
  if (rising && feet > 0) return Math.min(vy, -Math.min(DRAUGHT_RISE, Math.max(-GLIDE_FALL, (DRAUGHT_TOP - feet) * 4)));
  return vy > GLIDE_FALL ? GLIDE_FALL : undefined;
}

/** Páginas del tramo: un arco alto tras cada foso con aire, al que se llega planeando, y una sobre cada foso corto. */
export function pagesFor(run: WingRun, pits: readonly { x: number; width: number }[]): Page[] {
  const pages: Page[] = [];
  for (const p of pits) {
    if (!inside(run, p.x)) continue;
    if (p.width < DRAUGHT_FROM) {
      pages.push({ x: (p.x + p.width / 2) * TILE, up: 205 });
      continue;
    }
    // Sube con el aire y baja planeando: la pendiente es la de caer a `GLIDE_FALL` corriendo.
    pages.push({ x: (p.x + p.width * 0.55) * TILE, up: 220 }, { x: (p.x + p.width + 0.6) * TILE, up: 275 }, { x: (p.x + p.width + 2.6) * TILE, up: 225 });
  }
  return pages.filter((g) => g.x < (run.fin - 0.5) * TILE).sort((a, b) => a.x - b.x);
}

/** ¿Coge la página quien tiene el centro en `x` y los pies a `feet` px del suelo? */
export const catches = (page: Page, x: number, feet: number): boolean => Math.abs(page.x - x) < PAGE_REACH.x && Math.abs(page.up - feet - 50) < PAGE_REACH.y;

export const wings = feature<WingRun[]>({
  parse: (json, read) => read.list(json, 'alas', ['inicio', 'fin']),
  zones: (data) => data.map((r, i) => ({ name: `alas[${i}]`, from: r.inicio - 1, to: r.fin + 1 })),
  jumpAt(data, x, jump) {
    for (const r of data) if (inside(r, x)) return withWings(jump);
    return jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((r, i) => {
      const err = (problem: string): void => void errors.push({ where: `alas[${i}]`, problem });
      if (r.fin - r.inicio < MIN_RUN) err(`mide ${r.fin - r.inicio} baldosas (mínimo ${MIN_RUN})`);
      for (const c of level.challenges) {
        const from = (CHALLENGES as Partial<Record<string, ChallengeShape>>)[c.kind]?.zone(c.x).from;
        if (from !== undefined && from > r.inicio && from - r.fin < RACK_CLEAR) err(`acaba a ${Math.round((from - r.fin) * 10) / 10} baldosas de un reto (mínimo ${RACK_CLEAR}): planeando se llegaría por encima`);
      }
      const pits = level.spikes.filter((p) => inside(r, p.x));
      if (!pits.some((p) => p.width >= DRAUGHT_FROM)) err(`no tiene ningún foso de ${DRAUGHT_FROM} baldosas o más que cruzar planeando`);
      for (const p of pits) if (p.x + p.width > r.fin - 2) err(`tiene un foso en ${p.x} que no acaba 2 baldosas antes del perchero`);
      for (const p of level.spikes) if (!inside(r, p.x) && p.x + p.width > r.inicio - 1 && p.x < r.fin + 1) err(`corta un foso en ${p.x}`);
    });
    return errors;
  },
  seconds: (data) => ({ fast: 0, calm: data.length * 4 }),
});
