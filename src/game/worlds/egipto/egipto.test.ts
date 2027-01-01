import { describe, expect, it } from 'vitest';
import { SIGNS } from '../../../learning/challenges/egypt-signs';
import type { Grade } from '../../../learning/challenges/grade';
import { SLABS_LAKE, templeSlabsChallenge } from '../../../learning/challenges/temple-slabs';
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
import { maxGapJump } from '../../levels/spikes';
import { TILE, type ChallengeKind } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { WORLD_SVGS } from '../../mechanics/data';
import type { Scribe } from '../../mechanics/mundo-5/scribe';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import type { WorldDef } from '../types';
import { CASTLE, EGIPTO } from '.';

const { levels } = EGIPTO;
const [level] = levels;

describe('Egipto en construcción', () => {
  it('publicado, aún no existe para nadie, tampoco con 8 años y la prehistoria hecha', () => {
    const done = createGameState();
    completeLevel(done, 'prehistoria', 12, 3, 0);
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(EGIPTO, done, age, false)).toBe('soon');
  });

  it('en desarrollo y en las previews se abre sin candado', () => {
    expect(worldAccess(EGIPTO, createGameState(), 4, true)).toBe('open');
  });

  it('ya terminado, se abrirá al acabar el nivel 12 de la prehistoria, sin atajo por edad', () => {
    const open: WorldDef = { ...EGIPTO, gate: { ...EGIPTO.gate, devOnly: false } };
    const state = createGameState();
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'prehistoria', 11, 3, 0);
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'prehistoria', 12, 1, 0);
    expect(worldAccess(open, state, 4, false)).toBe('open');
  });
});

describe('los 12 tramos (docs/MUNDO-5.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: (typeof levels)[number]) => boolean): number => levels.findIndex(has) + 1;
  const slabs = (l: (typeof levels)[number]): number => (l.features?.find((f) => f.kind === 'empujables')?.data as unknown[] | undefined)?.length ?? 0;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { 'sign-door': 'A', 'scribe-bridge': 'B', 'nile-boat': 'C', 'temple-slabs': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'sign-door'], [4, 'scribe-bridge'], [7, 'nile-boat'], [9, 'temple-slabs']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'delta-nilo', 'papiros', 'aldea-adobe', 'palmeral', 'cantera-caliza', 'embarcadero-nilo', 'desierto-rojo', 'templo-columnas', 'jardin-templo', 'taller-escriba', 'rampa-obra', 'pie-piramide',
    ]);
    const crossed = EGIPTO.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes son dibujos de este mundo que se cargan', () => {
    expect(EGIPTO.music).toBe('egipto-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
  });

  it('escalones desde el 2, fosos desde el 4, plataformas y bloques que se empujan desde el 5 y fosos anchos desde el 7, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => slabs(l) > 0)).toBe(5);
    expect([slabs(levels[4]!), slabs(levels[7]!)]).toEqual([1, 2]);
    expect(from((l) => l.spikes.some((z) => z.width === 2))).toBe(7);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width === 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = EGIPTO;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 2, 3, 3, 4, 4, 4, 5, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('la escriba entrega la punta en el 1, antes de la primera puerta, y en ninguno más', () => {
    const scribes = levels.map((l) => l.features?.find((f) => f.kind === 'escriba')?.data as Scribe[] | undefined);
    expect(scribes.flatMap((s, i) => (s?.length ? [i + 1] : []))).toEqual([1]);
    expect(scribes[0]![0]!.x).toBeLessThan(CHALLENGE_SHAPES['sign-door'].zone(level!.challenges[0]!.x).from);
  });
});

describe('el mapa y el final', () => {
  const { map } = EGIPTO;

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });

  it('el final de la prehistoria abre este mundo solo si se puede abrir en esa versión', () => {
    expect(hasNextWorld('prehistoria', false)).toBe(false);
    expect(hasNextWorld('prehistoria', true)).toBe(true);
    const finished: WorldDef = { ...EGIPTO, gate: { ...EGIPTO.gate, devOnly: false } };
    expect(opensAfter(finished, 'prehistoria', 8, false)).toBe(true);
  });
});

describe('el taller de la escriba', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['sign-door', 'scribe-bridge', 'nile-boat']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('egypt-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla del ojo, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, EGIPTO)).toBe('locked');
    completeLevel(state, 'egipto', 12, 1, 0);
    expect(castleStatus(state, EGIPTO)).toBe('open');
    winMedal(state, 'egipto', 0);
    expect(castleStatus(state, EGIPTO)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('la puerta de los signos en el nivel', () => {
  it('la puerta no se salta, ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['sign-door'].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de su zona se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada signo que se enciende suena más agudo que el anterior', () => {
    const pitch = (index: number): number => {
      const layer = recipe('egipto-arpa', { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (let i = 1; i < 5; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });

  it('hay 12 signos distintos', () => {
    expect(new Set(SIGNS).size).toBe(12);
  });
});

describe('el puente de los escribas en el nivel', () => {
  it('el hueco no se salta, ni desde el suelo ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['scribe-bridge'].holds!(NORMAL_JUMP)).toBe(true);
  });
});

describe('la barca del Nilo en el nivel', () => {
  it('el río no se salta, ni desde la barca ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['nile-boat'].holds!(NORMAL_JUMP)).toBe(true);
  });
});

describe('las losas del templo en el nivel', () => {
  for (const band of ['small', 'medium', 'big'] as const) {
    it(`${band}: siempre hay camino, y ninguna losa que se hunda lleva el signo que toca y está al alcance`, () => {
      for (const grade of [1, 2, 3] as Grade[]) {
        for (let seed = 1; seed <= 200; seed++) {
          const { message, slabs } = templeSlabsChallenge(band, createRng(seed), grade);
          expect(stoneErrors(slabs, SLABS_LAKE)).toEqual([]);
          if (band === 'small') continue;
          const reach = maxGapJump() / TILE;
          const good = slabs.filter((s) => s.good);
          [undefined, ...good].forEach((from, step) => {
            const edge = from ? from.x + from.width / 2 : 0;
            const wrong = slabs.filter((s) => s.x > edge && s.sign === message[step % message.length] && s.order !== step);
            for (const s of wrong) expect(s.x - s.width / 2 - edge).toBeGreaterThan(reach);
          });
        }
      }
    });
  }
});
