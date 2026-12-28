import { describe, expect, it } from 'vitest';
import { ageBand, generateCastleQuiz } from '../../../learning/quiz';
import { iceFloesChallenge } from '../../../learning/challenges/ice-floes';
import { createRng } from '../../../learning/quiz/rng';
import { TRACKS } from '../../audio/score';
import { recipe } from '../../audio/sfx';
import { AMBIENTS } from '../../levels/ambients';
import { courseFor, enemyCount, freeStretches } from '../../enemies/enemy-layout';
import { NORMAL_JUMP } from '../../levels/jump';
import { toWorld } from '../../levels/parse';
import { castleChallenges, castleQuizPools, medalTexture } from '../../castle/castle';
import { CHALLENGE_SHAPES } from '../../levels/challenge-shapes';
import { validateLevel } from '../../levels/validate';
import { stoneErrors } from '../../challenges/pieces/stones';
import { TILE, type ChallengeKind } from '../../levels/types';
import { FAR_BANK, MAMMOTH } from '../../mechanics/mundo-4/mammoth';
import { ROCK_SIDE, SLAB_W } from '../../mechanics/mundo-4/hand-door';
import { ICE_FLOES, REINDEER_W, REINDEER_X } from '../../mechanics/mundo-4/ice-floes';
import type { Penumbra } from '../../mechanics/mundo-4/penumbra';
import { castleStatus, completeLevel, createGameState, winMedal, worldProgress } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import { WORLD_SVGS } from '../../mechanics/data';
import { CASTLE, PREHISTORIA } from '.';

const { levels } = PREHISTORIA;
const [first] = levels;

describe('la prehistoria en construcción', () => {
  it('publicada, aún no existe para nadie, tampoco con 8 años y la isla hecha', () => {
    const done = createGameState();
    completeLevel(done, 'isla', 12, 3, 0);
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(PREHISTORIA, done, age, false)).toBe('soon');
  });

  it('en desarrollo y en las previews se abre sin candado, sin haber jugado la isla', () => {
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(PREHISTORIA, createGameState(), age, true)).toBe('open');
  });

  it('terminada, se abrirá al llegar al nivel 12 de la isla, sin atajo por edad', () => {
    const finished = { ...PREHISTORIA, gate: { ...PREHISTORIA.gate, devOnly: false } };
    const state = createGameState();
    expect(worldAccess(finished, state, 8, false)).toBe('locked');
    completeLevel(state, 'isla', 12, 1, 0);
    expect(worldAccess(finished, state, 4, false)).toBe('open');
  });
});

describe('el mapa y los finales', () => {
  const { map } = PREHISTORIA;

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });

  it('el camino cruza sus 12 paisajes, sin repetir ninguno más adelante', () => {
    const crossed = map.skyline!.map((s) => s.ambient).filter((a, i, all) => a !== all[i - 1]);
    expect(crossed).toHaveLength(12);
    expect(new Set(crossed).size).toBe(12);
  });

  it('el final de la isla enseña la cueva, y abre este mundo, solo si se puede abrir en esa versión', () => {
    expect(hasNextWorld('isla', false)).toBe(false);
    expect(hasNextWorld('isla', true)).toBe(true);
    expect(opensAfter(PREHISTORIA, 'isla', 8, false)).toBe(false);
    const finished = { ...PREHISTORIA, gate: { ...PREHISTORIA.gate, devOnly: false } };
    expect(hasNextWorld('isla', false, [finished])).toBe(true);
    expect(opensAfter(finished, 'isla', 8, false)).toBe(true);
  });
});

describe('el gran hogar', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['trunk', 'hand-door', 'mammoth']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('clan-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla de la mano, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, PREHISTORIA)).toBe('locked');
    completeLevel(state, 'prehistoria', 12, 1, 0);
    expect(castleStatus(state, PREHISTORIA)).toBe('open');
    winMedal(state, 'prehistoria', 0);
    expect(castleStatus(state, PREHISTORIA)).toBe('done');
    expect(worldProgress(state, 'prehistoria').stars.size).toBe(1);
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los 12 tramos (docs/MUNDO-4.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: (typeof levels)[number]) => boolean): number => levels.findIndex(has) + 1;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { trunk: 'A', 'hand-door': 'B', mammoth: 'C', 'ice-floes': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'trunk'], [4, 'hand-door'], [7, 'mammoth'], [9, 'ice-floes']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'cueva-pinturas', 'tundra', 'abedules', 'rio-helado', 'pradera-mamuts', 'abrigo-roca', 'ventisca', 'glaciar', 'cueva-hielo', 'cantera-silex', 'desfiladero', 'campamento-clan',
    ]);
    const crossed = PREHISTORIA.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('sus fosos son grietas de hielo, sus plataformas lajas de piedra y suena su propia melodía', () => {
    for (const id of [...levels.map((l) => l.ambient), CASTLE.ambient]) {
      expect(AMBIENTS[id].pit, id).toBe('ice');
      expect(AMBIENTS[id].platform, id).toBe('slab');
    }
    expect(PREHISTORIA.music).toBe('prehistoria-nivel');
    expect(TRACKS['prehistoria-nivel'].bpm).toBeLessThan(TRACKS.level.bpm);
  });

  it('los adornos de los paisajes son dibujos de este mundo que se cargan', () => {
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
  });

  it('escalones desde el 2, grietas desde el 4, plataformas desde el 5 y grietas anchas desde el 7, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => l.spikes.some((z) => z.width === 2))).toBe(7);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width === 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = PREHISTORIA;
    const dangers = levels.map((l, i) => enemyCount(enemies, i + 1) + l.spikes.length);
    dangers.slice(1).forEach((n, i) => expect(n, `nivel ${i + 2}`).toBeGreaterThan(dangers[i]!));
    levels.forEach((l, i) => {
      if (i) expect(enemyCount(enemies, i + 1), `nivel ${i + 1}`).toBeGreaterThanOrEqual(enemyCount(enemies, i));
      expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1));
    });
  });

  it('en penumbra, con antorchas y pinturas, el 1, el 6 y el 9; la pintora solo está en el 1', () => {
    const dark = levels.map((l) => l.features?.find((f) => f.kind === 'penumbra')?.data as Penumbra | undefined);
    expect(dark.flatMap((d, i) => (d ? [i + 1] : []))).toEqual([1, 6, 9]);
    for (const d of dark) {
      if (!d) continue;
      expect(d.torches.length).toBeGreaterThan(2);
      expect(d.paintings.length).toBeGreaterThan(2);
    }
    expect(dark.flatMap((d, i) => (d?.painter ? [i + 1] : []))).toEqual([1]);
    // Entrega la brasa antes de la primera antorcha y del primer reto.
    expect(dark[0]!.painter!.x).toBeLessThan(Math.min(dark[0]!.torches[0]!.x, CHALLENGE_SHAPES.trunk.zone(first!.challenges[0]!.x).from));
  });
});

describe('el tronco en el nivel', () => {
  it('el barranco no se salta, ni desde el suelo ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES.trunk.holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de su zona se avisa con el nivel y el reto', () => {
    const { x } = first!.challenges[1]!;
    const errors = validateLevel({ ...first!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada palmo suena más agudo que el anterior', () => {
    const pitch = (index: number): number => {
      const layer = recipe('prehistoria-palmo', { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (let i = 1; i < 5; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });
});

describe('la puerta de las manos en el nivel', () => {
  it('la losa no se salta, tampoco desde un bloque', () => {
    expect(CHALLENGE_SHAPES['hand-door'].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('todo el dibujo de la losa queda dentro de su zona', () => {
    expect(CHALLENGE_SHAPES['hand-door'].zone(0).to * TILE).toBeGreaterThanOrEqual(SLAB_W + ROCK_SIDE);
  });
});

describe('el mamut en el nivel', () => {
  it('el río no se salta, ni desde el lomo ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES.mammoth.holds!(NORMAL_JUMP)).toBe(true);
  });

  it('la otra orilla que se dibuja queda dentro de su zona', () => {
    expect((CHALLENGE_SHAPES.mammoth.zone(0).to - MAMMOTH.lake!) * TILE).toBeGreaterThanOrEqual(FAR_BANK);
  });
});

describe('las placas de hielo en el nivel', () => {
  it('el lago no se salta, y siempre hay un camino de placas buenas con saltos cómodos', () => {
    expect(CHALLENGE_SHAPES['ice-floes'].holds!(NORMAL_JUMP)).toBe(true);
    for (const band of ['small', 'medium', 'big'] as const) {
      for (const grade of [1, 2, 3] as const) {
        for (let seed = 1; seed <= 300; seed++) expect(stoneErrors(iceFloesChallenge(band, createRng(seed), grade).floes, ICE_FLOES.lake), `${band}, grado ${grade}`).toEqual([]);
      }
    }
  });

  it('el reno queda dentro de su zona', () => {
    expect((CHALLENGE_SHAPES['ice-floes'].zone(0).to - ICE_FLOES.lake) * TILE).toBeGreaterThanOrEqual(REINDEER_X + REINDEER_W / 2);
  });
});
