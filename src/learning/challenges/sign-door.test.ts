import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { SIGNS } from './egypt-signs';
import { signDoorChallenge, signDoors } from './sign-door';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SHAPE = { small: { blocks: 2, legend: 1 }, medium: { blocks: 3, legend: 3 }, big: { blocks: 3, legend: 4 } } as const;

describe('la puerta de los signos', () => {
  it.each(BANDS)('%s: una sola solución, bloques distintos y la leyenda explica toda la puerta', (band) => {
    for (const seed of SEEDS) {
      const c = signDoorChallenge(band, createRng(seed));
      expect(c.options).toHaveLength(SHAPE[band].blocks);
      expect(new Set(c.options.map(String)).size).toBe(c.options.length);
      expect(c.options.filter((o) => String(o) === String(c.message))).toHaveLength(1);
      expect(c.options[c.correct]).toEqual(c.message);
      expect(c.legend).toHaveLength(SHAPE[band].legend);
      expect(new Set(c.legend).size).toBe(c.legend.length);
      for (const s of c.message) expect(c.legend).toContain(s);
      for (const o of c.options) expect(o).toHaveLength(c.message.length);
      expect(c.shown).toBe(band === 'small');
    }
  });

  it('los pequeños: un solo signo, y nunca dos de silueta parecida', () => {
    for (const seed of SEEDS) {
      const { message, options } = signDoorChallenge('small', createRng(seed));
      expect(message).toHaveLength(1);
      expect(['flor,junco', 'estrella,sol']).not.toContain(options.flat().sort().join());
    }
  });

  it('los medianos: los tres dibujos están en la leyenda, así que hay que mirarla', () => {
    for (const seed of SEEDS) {
      const { legend, options } = signDoorChallenge('medium', createRng(seed));
      expect(options.flat().sort()).toEqual([...legend].sort());
    }
  });

  it('los mayores: mensajes de 2 y de 3; una tira cambia el orden y otra, un dibujo', () => {
    const lengths = new Set<number>();
    for (const seed of SEEDS) {
      const { message, legend, options, correct } = signDoorChallenge('big', createRng(seed));
      lengths.add(message.length);
      expect(new Set(message).size).toBe(message.length);
      const wrong = options.filter((_, i) => i !== correct);
      const sameSigns = wrong.filter((o) => [...o].sort().join() === [...message].sort().join());
      expect(sameSigns).toHaveLength(1);
      const changed = wrong.find((o) => o !== sameSigns[0])!;
      expect(changed.filter((s, i) => s !== message[i])).toHaveLength(1);
      expect(new Set(changed).size).toBe(changed.length);
      for (const s of changed) expect(legend).toContain(s);
    }
    expect([...lengths].sort()).toEqual([2, 3]);
  });

  it('en cada franja salen los 12 signos y la respuesta cambia de bloque', () => {
    for (const band of BANDS) {
      const all = SEEDS.map((seed) => signDoorChallenge(band, createRng(seed)));
      expect(new Set(all.flatMap((c) => c.message)).size).toBe(SIGNS.length);
      expect(new Set(all.map((c) => c.correct)).size).toBe(SHAPE[band].blocks);
    }
  });

  it('dos puertas seguidas no comparten signos', () => {
    for (const band of BANDS) {
      for (const seed of SEEDS) {
        const next = signDoors(band, createRng(seed));
        const messages = [next(), next(), next(), next()].map((c) => c.message);
        for (let i = 1; i < messages.length; i++) expect(messages[i]!.filter((s) => messages[i - 1]!.includes(s))).toEqual([]);
      }
    }
  });
});
