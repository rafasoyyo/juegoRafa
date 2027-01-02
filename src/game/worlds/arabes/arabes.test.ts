import { describe, expect, it } from 'vitest';
import type { Grade } from '../../../learning/challenges/grade';
import { fountainTiles, POND } from '../../../learning/challenges/fountain-tiles';
import { createRng } from '../../../learning/quiz/rng';
import { ageBand, generateCastleQuiz } from '../../../learning/quiz';
import { recipe } from '../../audio/sfx';
import { castleChallenges, castleQuizPools, medalTexture } from '../../castle/castle';
import { stoneErrors } from '../../challenges/pieces/stones';
import { courseFor, enemyCount, freeStretches } from '../../enemies/enemy-layout';
import { AMBIENTS } from '../../levels/ambients';
import { CHALLENGE_SHAPES } from '../../levels/challenge-shapes';
import { NORMAL_JUMP } from '../../levels/jump';
import { toWorld } from '../../levels/parse';
import type { ChallengeKind } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { WORLD_SVGS } from '../../mechanics/data';
import { phrases, pitchOf, type Note } from '../../mechanics/mundo-7/melody';
import type { Sage } from '../../mechanics/mundo-7/sage';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import { ARABES, CASTLE } from '.';

const { levels } = ARABES;
const [level] = levels;

describe('la puerta', () => {
  it('se abre al superar el nivel 12 de Roma, sin atajo por edad, también en las previews', () => {
    for (const dev of [false, true]) {
      const state = createGameState();
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(ARABES, state, age, dev)).toBe('locked');
      for (let level = 1; level <= 11; level++) completeLevel(state, 'roma', level, 3, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(ARABES, state, age, dev)).toBe('locked');
      completeLevel(state, 'roma', 12, 1, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(ARABES, state, age, dev)).toBe('open');
    }
  });

  it('el final de Roma abre este mundo, a cualquier edad', () => {
    expect(hasNextWorld('roma', false)).toBe(true);
    for (const age of [3, 5, 8, undefined]) expect(opensAfter(ARABES, 'roma', age, false)).toBe(true);
  });
});

describe('los 12 tramos (docs/MUNDO-7.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: (typeof levels)[number]) => boolean): number => levels.findIndex(has) + 1;
  const of = (l: (typeof levels)[number], kind: string): number => (l.features?.find((f) => f.kind === kind)?.data as unknown[] | undefined)?.length ?? 0;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { 'souk-scale': 'A', 'coin-gate': 'B', 'caravan': 'C', 'fountain-tiles': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'souk-scale'], [4, 'coin-gate'], [7, 'caravan'], [9, 'fountain-tiles']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'dunas', 'oasis', 'camino-caravanas', 'murallas-rojas', 'zoco', 'callejas-noche', 'huerta-norias', 'patio-naranjos', 'taller-azulejos', 'jardin-surtidores', 'observatorio-estrellas', 'patio-cupula',
    ]);
    const crossed = ARABES.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes son dibujos de este mundo que se cargan', () => {
    expect(ARABES.music).toBe('arabes-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
  });

  it('escalones desde el 2, fosos desde el 4, plataformas y surtidores desde el 5 y fosos anchos desde el 7, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => of(l, 'surtidores') > 0)).toBe(5);
    expect(from((l) => l.spikes.some((z) => z.width === 2))).toBe(7);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width === 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('en todos los niveles suena al menos una cuerda, y ninguna melodía se repite', () => {
    const tunes = levels.flatMap((l) => {
      const notes = l.features?.find((f) => f.kind === 'melodia')?.data as Note[];
      return phrases(notes).map((p) => p.map((i) => pitchOf(notes[i]!.height)).join());
    });
    for (const l of levels) expect(of(l, 'melodia')).toBeGreaterThan(0);
    expect(new Set(tunes).size).toBe(tunes.length);
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = ARABES;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([3, 4, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 3, 3, 3, 4, 4, 5, 5, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('la sabia enseña la cúpula en el 1, antes de la primera balanza, y en ninguno más', () => {
    const sages = levels.map((l) => l.features?.find((f) => f.kind === 'sabia')?.data as Sage[] | undefined);
    expect(sages.flatMap((s, i) => (s?.length ? [i + 1] : []))).toEqual([1]);
    expect(sages[0]![0]!.x).toBeLessThan(CHALLENGE_SHAPES['souk-scale'].zone(level!.challenges[0]!.x).from);
  });
});

describe('el mapa y el final', () => {
  const { map } = ARABES;

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });
});

describe('la casa de los sabios', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['souk-scale', 'coin-gate', 'wooden-caravan']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('garden-review');
    }
  });

  it('las dos preguntas son de pruebas distintas y solo la última puede ser de cuentas o de lectura', () => {
    const ctx = { alias: 'ANA', recap: { level: 12, ambient: 'nieve' as const, hedgehogs: 0, bees: 0, cookies: 0, blocksHit: 0, blocksTotal: 0 }, ambients: ['nieve'] };
    for (const age of [4, 6, 8]) {
      let skills = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const [first, last] = generateCastleQuiz(castleQuizPools(CASTLE), ageBand(age), createRng(seed), ctx);
        expect(first!.kind).not.toBe(last!.kind);
        expect(first!.hint).not.toBe('reveal');
        if (last!.hint === 'reveal') skills++;
      }
      expect(skills > 0).toBe(age > 4);
    }
  });

  it('se abre tras el nivel 12 y da siempre la medalla de la estrella, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, ARABES)).toBe('locked');
    completeLevel(state, 'arabes', 12, 1, 0);
    expect(castleStatus(state, ARABES)).toBe('open');
    winMedal(state, 'arabes', 0);
    expect(castleStatus(state, ARABES)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los retos en el nivel', () => {
  it.each(['souk-scale', 'coin-gate', 'caravan', 'wooden-caravan'] as const)('%s no se salta, ni desde el último bloque', (kind) => {
    expect(CHALLENGE_SHAPES[kind].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de la zona de la balanza se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada cuerda del laúd suena más aguda que la anterior', () => {
    const pitch = (index: number): number => {
      const layer = recipe('arabes-laud', { index }).layers[0]!;
      return layer.kind !== 'tone' ? 0 : typeof layer.freq === 'number' ? layer.freq : layer.freq[layer.freq.length - 1]![1];
    };
    for (let i = 1; i < 5; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });
});

describe('los azulejos de la fuente en el nivel', () => {
  it.each(['small', 'medium', 'big'] as const)('%s: siempre hay camino y los buenos valen lo que la fuente', (band) => {
    for (const grade of [1, 2, 3] as Grade[]) {
      for (let seed = 1; seed <= 200; seed++) {
        const { target, tiles } = fountainTiles(band, createRng(seed))(grade);
        expect(stoneErrors(tiles, POND)).toEqual([]);
        for (const t of tiles) expect(t.parts.reduce((a, b) => a + b, 0) === target).toBe(t.good);
      }
    }
  });
});
