/**
 * Novedad «Melodía» (añadida al programar, ver `docs/MUNDO-7.md`, «Decisiones»): adornos colgados de una cuerda que
 * suenan al rozarlos. Cuanto más alto cuelga uno, más aguda es su nota. Nunca hacen falta para pasar ni dan galletas.
 * En el JSON, `"melodia": [{ "x": 30, "height": 1.2 }, …]`, en baldosas; los que van seguidos forman una cuerda.
 * TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { ChallengeShape } from '../../levels/challenge-shapes';
import { CHALLENGES } from './shapes';

export interface Note {
  x: number;
  height: number;
}

/** Alto del centro de un adorno, en baldosas: todos se rozan corriendo o con un salto. */
export const NOTE_MIN = 0.8;
export const NOTE_MAX = 3.2;
/** Los que están a esta distancia o menos van en la misma cuerda. */
export const PHRASE_GAP = 2;
/** Lo que sobresale la cuerda por cada extremo, hasta su poste. */
export const POST = 0.9;
/** Notas distintas de la escala. */
export const PITCHES = 8;

/** Nota de un adorno, de 0 (grave) a `PITCHES` − 1. */
export const pitchOf = (height: number): number => Math.round(((Math.min(NOTE_MAX, Math.max(NOTE_MIN, height)) - NOTE_MIN) / (NOTE_MAX - NOTE_MIN)) * (PITCHES - 1));

/** Cuerdas: grupos de índices de adornos seguidos. */
export function phrases(notes: readonly Note[]): number[][] {
  const order = notes.map((_, i) => i).sort((a, b) => notes[a]!.x - notes[b]!.x);
  const out: number[][] = [];
  for (const i of order) {
    const last = out[out.length - 1];
    if (last && notes[i]!.x - notes[last[last.length - 1]!]!.x <= PHRASE_GAP) last.push(i);
    else out.push([i]);
  }
  return out;
}

export const melody = feature<Note[]>({
  parse: (json, read) => read.list(json, 'melodia', ['x', 'height']),
  // No estorba: los rivales pueden pasear por debajo.
  zones: () => [],
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((n, i) => {
      if (n.height < NOTE_MIN || n.height > NOTE_MAX) errors.push({ where: `melodia[${i}]`, problem: `cuelga a ${n.height} baldosas (entre ${NOTE_MIN} y ${NOTE_MAX})` });
    });
    for (const group of phrases(data)) {
      const err = (problem: string): void => void errors.push({ where: `melodia[${group[0]}]`, problem });
      if (group.length < 3) err('su cuerda lleva menos de 3 adornos');
      const from = data[group[0]!]!.x - POST;
      const to = data[group[group.length - 1]!]!.x + POST;
      const hits = (a: number, b: number): boolean => a < to && b > from;
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`su cuerda tapa el bloque de ${b.x}`);
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`su cuerda pisa el escalón de ${s.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`su cuerda cruza la plataforma de ${p.x}`);
      for (const c of level.challenges) {
        const zone = (CHALLENGES as Partial<Record<string, ChallengeShape>>)[c.kind]?.zone(c.x);
        if (zone && hits(zone.from, zone.to)) err(`su cuerda entra en el reto de ${c.x}`);
      }
    }
    return errors;
  },
});
