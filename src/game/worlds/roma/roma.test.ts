import { describe, expect, it } from 'vitest';
import type { Grade } from '../../../learning/challenges/grade';
import { markValue, ROAD_LAKE, roadSlabsChallenge } from '../../../learning/challenges/road-slabs';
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
import type { Engineer } from '../../mechanics/mundo-6/engineer';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import type { WorldDef } from '../types';
import { CASTLE, ROMA } from '.';

const { levels } = ROMA;
const [level] = levels;

describe('Roma en construcción', () => {
  it('publicado, aún no existe para nadie, tampoco con 8 años y Egipto hecho', () => {
    const done = createGameState();
    completeLevel(done, 'egipto', 12, 3, 0);
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(ROMA, done, age, false)).toBe('soon');
  });

  it('en desarrollo y en las previews se abre sin candado', () => {
    expect(worldAccess(ROMA, createGameState(), 4, true)).toBe('open');
  });

  it('ya terminado, se abrirá al acabar el nivel 12 de Egipto, sin atajo por edad', () => {
    const open: WorldDef = { ...ROMA, gate: { ...ROMA.gate, devOnly: false } };
    const state = createGameState();
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'egipto', 11, 3, 0);
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'egipto', 12, 1, 0);
    expect(worldAccess(open, state, 4, false)).toBe('open');
  });
});

describe('los 12 tramos (docs/MUNDO-6.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: (typeof levels)[number]) => boolean): number => levels.findIndex(has) + 1;
  const ways = (l: (typeof levels)[number]): number => (l.features?.find((f) => f.kind === 'caminos')?.data as unknown[] | undefined)?.length ?? 0;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { 'legion-rows': 'A', 'arch-stones': 'B', 'market-cart': 'C', 'road-slabs': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'legion-rows'], [4, 'arch-stones'], [7, 'market-cart'], [9, 'road-slabs']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'puerto-romano', 'calzada', 'mercado-romano', 'olivares', 'campamento', 'alfareria', 'puente-romano', 'acueducto-obras', 'colina-pinos', 'termas', 'foro', 'plaza-fuente',
    ]);
    const crossed = ROMA.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes son dibujos de este mundo que se cargan', () => {
    expect(ROMA.music).toBe('roma-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
  });

  it('escalones desde el 2, fosos desde el 4, plataformas y dos caminos desde el 5 y fosos anchos desde el 7, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => ways(l) > 0)).toBe(5);
    expect(levels.map(ways)).toEqual([0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1]);
    expect(from((l) => l.spikes.some((z) => z.width === 2))).toBe(7);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width === 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = ROMA;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([3, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 11]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('la ingeniera enseña el plano en el 1, antes de la primera muralla, y en ninguno más', () => {
    const engineers = levels.map((l) => l.features?.find((f) => f.kind === 'ingeniera')?.data as Engineer[] | undefined);
    expect(engineers.flatMap((s, i) => (s?.length ? [i + 1] : []))).toEqual([1]);
    expect(engineers[0]![0]!.x).toBeLessThan(CHALLENGE_SHAPES['legion-rows'].zone(level!.challenges[0]!.x).from);
  });
});

describe('el mapa y el final', () => {
  const { map } = ROMA;

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });

  it('el final de Egipto abre este mundo solo si se puede abrir en esa versión', () => {
    expect(hasNextWorld('egipto', false)).toBe(false);
    expect(hasNextWorld('egipto', true)).toBe(true);
    const finished: WorldDef = { ...ROMA, gate: { ...ROMA.gate, devOnly: false } };
    expect(opensAfter(finished, 'egipto', 8, false)).toBe(true);
  });
});

describe('la casa del agua', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['legion-rows', 'arch-stones', 'market-boat']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('roman-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla del acueducto, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, ROMA)).toBe('locked');
    completeLevel(state, 'roma', 12, 1, 0);
    expect(castleStatus(state, ROMA)).toBe('open');
    winMedal(state, 'roma', 0);
    expect(castleStatus(state, ROMA)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los retos en el nivel', () => {
  it.each(['legion-rows', 'arch-stones', 'market-cart', 'market-boat'] as const)('%s no se salta, ni desde el último bloque', (kind) => {
    expect(CHALLENGE_SHAPES[kind].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de la zona de la muralla se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada grupo que se enciende suena más agudo que el anterior', () => {
    const pitch = (index: number): number => {
      const layer = recipe('roma-flauta', { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (let i = 1; i < 5; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });
});

describe('las losas de la calzada en el nivel', () => {
  it.each(['small', 'medium', 'big'] as const)('%s: siempre hay camino y las buenas valen lo que el miliario', (band) => {
    for (const grade of [1, 2, 3] as Grade[]) {
      for (let seed = 1; seed <= 200; seed++) {
        const { target, slabs } = roadSlabsChallenge(band, createRng(seed), grade);
        expect(stoneErrors(slabs, ROAD_LAKE)).toEqual([]);
        for (const s of slabs) expect(markValue(s.mark) === markValue(target)).toBe(s.good);
      }
    }
  });
});
