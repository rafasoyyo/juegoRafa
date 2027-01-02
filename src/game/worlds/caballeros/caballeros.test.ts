import { describe, expect, it } from 'vitest';
import { giantBoardChallenge, BOARD_LAKE } from '../../../learning/challenges/giant-board';
import type { Grade } from '../../../learning/challenges/grade';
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
import { ringsFor, type HorseRide } from '../../mechanics/mundo-8/horse';
import type { Squire } from '../../mechanics/mundo-8/squire';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import { WORLDS } from '../registry';
import { CABALLEROS, CASTLE } from '.';

const { levels } = CABALLEROS;
const [level] = levels;
type Level = (typeof levels)[number];
const rides = (l: Level): HorseRide[] => (l.features?.find((f) => f.kind === 'caballo')?.data as HorseRide[] | undefined) ?? [];

describe('la puerta de los caballeros', () => {
  it('se abre al superar el nivel 12 de los árabes, sin atajo por edad, también en las previews', () => {
    for (const dev of [false, true]) {
      const state = createGameState();
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(CABALLEROS, state, age, dev)).toBe('locked');
      for (let level = 1; level <= 11; level++) completeLevel(state, 'arabes', level, 3, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(CABALLEROS, state, age, dev)).toBe('locked');
      completeLevel(state, 'arabes', 12, 1, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(CABALLEROS, state, age, dev)).toBe('open');
    }
  });

  it('el final de los árabes abre este mundo, a cualquier edad', () => {
    expect(hasNextWorld('arabes', false)).toBe(true);
    for (const age of [3, 5, 8, undefined]) expect(opensAfter(CABALLEROS, 'arabes', age, false)).toBe(true);
  });
});

describe('los 12 tramos (docs/MUNDO-8.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: Level) => boolean): number => levels.findIndex(has) + 1;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { 'split-shield': 'A', drawbridge: 'B', 'feast-cake': 'C', 'giant-board': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'split-shield'], [4, 'drawbridge'], [7, 'feast-cake'], [9, 'giant-board']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'aldea-medieval', 'molino-viento', 'prado-torneo', 'bosque-robles', 'puente-piedra', 'posada-noche', 'vinedos', 'ruinas-niebla', 'taller-estandartes', 'cocinas', 'muralla', 'patio-armas',
    ]);
    const crossed = CABALLEROS.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes y del mapa son dibujos de este mundo que se cargan', () => {
    expect(CABALLEROS.music).toBe('caballeros-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
    for (const d of CABALLEROS.map.decor) expect(loaded).toContain(d.key);
  });

  it('escalones desde el 2, fosos desde el 4, plataformas desde el 5 y fosos anchos desde el 6, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    const onFoot = (l: Level) => l.spikes.filter((z) => !rides(l).some((r) => z.x > r.inicio && z.x < r.fin));
    expect(from((l) => onFoot(l).some((z) => z.width > 1))).toBe(6);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width >= 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('a caballo en el 5, el 8, el 10, el 11 y el 12: dos fosos anchos y más de una anilla por foso', () => {
    expect(levels.map((l) => rides(l).length)).toEqual([0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1]);
    for (const l of levels) {
      for (const r of rides(l)) {
        const pits = l.spikes.filter((z) => z.x > r.inicio && z.x < r.fin);
        expect(pits).toHaveLength(2);
        for (const z of pits) expect(z.width).toBeGreaterThanOrEqual(2);
        expect(ringsFor(r, pits).length).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = CABALLEROS;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 3, 3, 4, 4, 4, 5, 5, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('el escudero espera en el 1, antes de la primera puerta, y en ninguno más', () => {
    const squires = levels.map((l) => l.features?.find((f) => f.kind === 'escudero')?.data as Squire[] | undefined);
    expect(squires.flatMap((s, i) => (s?.length ? [i + 1] : []))).toEqual([1]);
    expect(squires[0]![0]!.x).toBeLessThan(CHALLENGE_SHAPES['split-shield'].zone(level!.challenges[0]!.x).from);
  });
});

describe('amigos, poder y mapa', () => {
  it('doce amigos distintos, ninguno de otro mundo, y un poder que nadie más tiene', () => {
    expect(new Set(CABALLEROS.friends).size).toBe(12);
    const others = WORLDS.filter((w) => w.id !== CABALLEROS.id);
    for (const f of CABALLEROS.friends!) {
      for (const w of others) expect(w.friends ?? [], `${f} en ${w.id}`).not.toContain(f);
    }
    for (const w of others) expect(w.power?.effect).not.toBe(CABALLEROS.power!.effect);
  });

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    const { map } = CABALLEROS;
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });
});

describe('la sala del banquete', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['split-shield', 'drawbridge', 'feast-cake']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('knights-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla del escudo, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, CABALLEROS)).toBe('locked');
    completeLevel(state, 'caballeros', 12, 1, 0);
    expect(castleStatus(state, CABALLEROS)).toBe('open');
    winMedal(state, 'caballeros', 0);
    expect(castleStatus(state, CABALLEROS)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los retos en el nivel', () => {
  it.each(['split-shield', 'drawbridge', 'feast-cake', 'giant-board'] as const)('%s no se salta, ni desde el último bloque', (kind) => {
    expect(CHALLENGE_SHAPES[kind].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de la zona de la puerta se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada cosa que se cuenta suena más aguda que la anterior', () => {
    const pitch = (name: 'caballeros-laud' | 'caballeros-anilla', index: number): number => {
      const layer = recipe(name, { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (const name of ['caballeros-laud', 'caballeros-anilla'] as const) for (let i = 1; i < 9; i++) expect(pitch(name, i)).toBeGreaterThan(pitch(name, i - 1));
  });
});

describe('el tablero gigante en el nivel', () => {
  it.each(['small', 'medium', 'big'] as const)('%s: siempre hay camino', (band) => {
    for (const grade of [1, 2, 3] as Grade[]) {
      for (let seed = 1; seed <= 200; seed++) expect(stoneErrors(giantBoardChallenge(band, createRng(seed), grade).tiles, BOARD_LAKE)).toEqual([]);
    }
  });
});
