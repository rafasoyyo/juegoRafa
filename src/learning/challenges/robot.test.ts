import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { fixChallenge, fixings } from './fix-robot';
import type { Grade } from './grade';
import { answerBy, explains, predictChallenge, predictions } from './predict-robot';
import { cardKey, common, fits, hasTrait, oddOnes, shared, THING_CARDS, traitOf, type TraitKind } from './robot-cards';
import { SECRET_LAKE, secretChallenge, secrets } from './secret-rule';
import { teachChallenge, teachings } from './teach-robot';

const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe('tarjetas', () => {
  it('cada cosa es distinta y la regla es lo que comparten todas', () => {
    expect(new Set(THING_CARDS.map(cardKey)).size).toBe(THING_CARDS.length);
    const red = THING_CARDS.filter((c) => c.color === 'rojo');
    expect(common(red)).toEqual([{ is: 'color', v: 'rojo' }]);
    expect(oddOnes([...red.filter((c) => c.kin === 'animal').slice(0, 2), red.find((c) => c.kin === 'fruta')!])).toEqual([2]);
  });
});

describe.each(CASES)('%s, grado %i', (band, grade) => {
  it('A: una sola tarjeta cumple lo que comparten los ejemplos', () => {
    for (const seed of SEEDS) {
      const c = teachChallenge(band, createRng(seed), grade);
      expect(c.rule).toHaveLength(band === 'big' ? 2 : 1);
      expect(c.rule.map((t) => t.is).sort()).toEqual(expect.arrayContaining([band === 'medium' ? 'clase' : 'color']));
      expect(c.options).toHaveLength(band === 'small' ? 2 : 3);
      expect(c.options.map((o) => fits(o, c.rule))).toEqual(c.options.map((_, i) => i === c.correct));
      expect(new Set([...c.options, ...c.examples].map(cardKey)).size).toBe(c.options.length + c.examples.length);
      const wrong = c.options.filter((_, i) => i !== c.correct);
      const close = wrong.filter((w) => (band === 'big' ? c.rule.some((t) => hasTrait(w, t)) : c.examples.some((e) => shared(w, e) > 0)));
      if (grade === 1) expect(close).toHaveLength(0);
      if (grade === 3) expect(close).toHaveLength(wrong.length);
    }
  });

  it('B: sobra una y solo una, y la que entra sí cumple', () => {
    for (const seed of SEEDS) {
      const c = fixChallenge(band, createRng(seed), grade);
      expect(oddOnes(c.row)).toEqual([c.bad]);
      expect(c.options[c.correct]).toBe(c.bad);
      expect(c.options).toHaveLength(band === 'small' ? 2 : 3);
      const row = c.row.map((x, i) => (i === c.bad ? c.fix : x));
      expect(common(row)).toEqual(expect.arrayContaining(c.rule));
      expect(new Set(row.map(cardKey)).size).toBe(row.length);
    }
  });

  it('C: lo que explica los ejemplos da un solo cesto', () => {
    for (const seed of SEEDS) {
      const c = predictChallenge(band, createRng(seed), grade);
      const right = c.options[c.correct]!;
      expect(new Set(c.options).size).toBe(band === 'small' ? 2 : 3);
      expect(answerBy(c.examples, c.by, c.fresh)).toBe(right);
      const kinds: TraitKind[] = ['clase', 'color', 'forma'];
      for (const by of kinds.filter((k) => traitOf(c.fresh, k) !== undefined && explains(c.examples, k))) expect([right, undefined]).toContain(answerBy(c.examples, by, c.fresh));
      expect(c.examples).toHaveLength(band === 'small' ? 2 : 3);
      expect(c.examples.filter((e) => e.no)).toHaveLength(band === 'big' ? 1 : 0);
      expect(c.examples.some((e) => cardKey(e.card) === cardKey(c.fresh))).toBe(grade === 1);
      if (band === 'small') for (const e of c.examples) expect(e.basket).toBe(traitOf(e.card, 'color'));
    }
  });

  it('D: siempre se cruza, y cada plataforma dice la verdad', () => {
    for (const seed of SEEDS) {
      const c = secretChallenge(band, createRng(seed), grade);
      expect(stoneErrors(c.stones, SECRET_LAKE)).toEqual([]);
      expect(c.parts).toHaveLength(band === 'medium' ? 2 : 1);
      for (const s of c.stones) if (s.card) expect(fits(s.card, c.parts[s.part]!.rule)).toBe(s.good);
      for (const p of c.parts) {
        expect(fits(p.yes, p.rule)).toBe(true);
        // Cada «no» falla en un solo rasgo, y entre todos descartan todos.
        expect(p.no.map((n) => p.rule.filter((t) => !hasTrait(n, t)).length)).toEqual(p.no.map(() => 1));
        expect(p.no).toHaveLength(p.rule.length);
        for (const n of p.no) expect(shared(n, p.yes)).toBe(2);
      }
      if (band === 'medium') expect(c.parts.map((p) => p.rule[0]!.is)).toEqual(['color', 'forma']);
      expect(c.stones.filter((s) => !s.good)).toHaveLength(2);
    }
  });
});

describe('en un nivel', () => {
  it.each(BANDS)('%s: dos seguidos no se repiten', (band) => {
    for (let seed = 1; seed <= 30; seed++) {
      const rng = createRng(seed);
      const [a, b, c, d] = [teachings(band, rng), fixings(band, rng), predictions(band, rng), secrets(band, rng)];
      const seen = { a: '', b: '', c: '', d: '' };
      for (let i = 0; i < 5; i++) {
        const now = { a: JSON.stringify(a().rule), b: JSON.stringify(b().rule), c: JSON.stringify(c().fresh), d: cardKey(d().parts[0]!.yes) };
        expect(now.a).not.toBe(seen.a);
        expect(now.b).not.toBe(seen.b);
        expect(now.d).not.toBe(seen.d);
        Object.assign(seen, now);
      }
    }
  });
});
