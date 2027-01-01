import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { alike, sameInk, SIGNS, type Sign } from './egypt-signs';
import type { Grade } from './grade';
import { signDoorChallenge, signDoors } from './sign-door';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SHAPE = { small: { blocks: 2, legend: 1 }, medium: { blocks: 3, legend: 3 }, big: { blocks: 3, legend: 4 } } as const;

const GRADES: readonly Grade[] = [1, 2, 3];
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));
const close = (a: Sign, b: Sign): boolean => alike(a, b) || sameInk(a, b);

describe('la puerta de los signos', () => {
  it.each(CASES)('%s, grado %i: una sola solución, bloques distintos y la leyenda explica toda la puerta', (band, grade) => {
    for (const seed of SEEDS) {
      const c = signDoorChallenge(band, createRng(seed), [], grade);
      expect(c.options).toHaveLength(SHAPE[band].blocks);
      expect(new Set(c.options.map(String)).size).toBe(c.options.length);
      expect(c.options[c.correct]).toEqual(c.message);
      expect(c.legend).toHaveLength(SHAPE[band].legend);
      expect(new Set(c.legend).size).toBe(c.legend.length);
      for (const s of c.message) expect(c.legend).toContain(s);
      for (const o of c.options) expect(o).toHaveLength(c.message.length);
      expect(c.message).toHaveLength(band !== 'big' ? 1 : grade === 1 ? 2 : 3);
      expect(c.shown).toBe(band === 'small');
    }
  });

  it('los pequeños: los dos dibujos, muy distintos en el grado 1 y parecidos en el 3', () => {
    for (const seed of SEEDS) {
      const pair = (grade: Grade): [Sign, Sign] => signDoorChallenge('small', createRng(seed), [], grade).options.flat() as [Sign, Sign];
      expect(close(...pair(1))).toBe(false);
      expect(alike(...pair(2))).toBe(false);
      expect(close(...pair(3))).toBe(true);
    }
  });

  it('los medianos: los tres dibujos están en la leyenda, así que hay que mirarla, y se parecen más en cada grado', () => {
    for (const grade of GRADES) {
      for (const seed of SEEDS) {
        const { legend, options, message } = signDoorChallenge('medium', createRng(seed), [], grade);
        expect(options.flat().sort()).toEqual([...legend].sort());
        const others = legend.filter((s) => s !== message[0]);
        if (grade === 1) expect(close(others[0]!, others[1]!) || others.some((s) => close(s, message[0]!))).toBe(false);
        if (grade === 3) for (const s of others) expect(close(s, message[0]!)).toBe(true);
      }
    }
  });

  it('los mayores: solo en el grado 3 una tira lleva los mismos dibujos en otro orden; las demás cambian uno', () => {
    for (const grade of GRADES) {
      for (const seed of SEEDS) {
        const { message, legend, options, correct } = signDoorChallenge('big', createRng(seed), [], grade);
        expect(new Set(message).size).toBe(message.length);
        const wrong = options.filter((_, i) => i !== correct);
        const sameSigns = wrong.filter((o) => [...o].sort().join() === [...message].sort().join());
        expect(sameSigns).toHaveLength(grade === 3 ? 1 : 0);
        for (const changed of wrong.filter((o) => !sameSigns.includes(o))) {
          expect(changed.filter((s, i) => s !== message[i])).toHaveLength(1);
          expect(new Set(changed).size).toBe(changed.length);
          for (const s of changed) expect(legend).toContain(s);
        }
      }
    }
  });

  it('en cada franja salen los 12 signos y la respuesta cambia de bloque', () => {
    for (const [band, grade] of CASES) {
      const all = SEEDS.map((seed) => signDoorChallenge(band, createRng(seed), [], grade));
      expect(new Set(all.flatMap((c) => c.message)).size).toBe(SIGNS.length);
      expect(new Set(all.map((c) => c.correct)).size).toBe(SHAPE[band].blocks);
    }
  });

  it('dos puertas seguidas no comparten signos', () => {
    for (const [band, grade] of CASES) {
      for (const seed of SEEDS) {
        const next = signDoors(band, createRng(seed), grade);
        const messages = [next(), next(), next(), next()].map((c) => c.message);
        for (let i = 1; i < messages.length; i++) expect(messages[i]!.filter((s) => messages[i - 1]!.includes(s))).toEqual([]);
      }
    }
  });
});
