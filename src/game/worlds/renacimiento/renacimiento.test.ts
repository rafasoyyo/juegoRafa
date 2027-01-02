import { describe, expect, it } from 'vitest';
import { PATIO, canvasesChallenge } from '../../../learning/challenges/canvases';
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
import type { Painter } from '../../mechanics/mundo-9/painter';
import type { Sketch } from '../../mechanics/mundo-9/sketches';
import { DRAUGHT_FROM, pagesFor, type WingRun } from '../../mechanics/mundo-9/wings';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { hasNextWorld, opensAfter, worldAccess } from '../access';
import { WORLDS } from '../registry';
import { CASTLE, RENACIMIENTO } from '.';

const { levels } = RENACIMIENTO;
type Level = (typeof levels)[number];
const data = <T>(l: Level, kind: string): T[] => (l.features?.find((f) => f.kind === kind)?.data as T[] | undefined) ?? [];
const runs = (l: Level): WingRun[] => data<WingRun>(l, 'alas');
const inRun = (l: Level, x: number): boolean => runs(l).some((r) => x > r.inicio && x < r.fin);

describe('la puerta del Renacimiento', () => {
  it('se abre al superar el nivel 12 de los caballeros, sin atajo por edad, también en las previews', () => {
    for (const dev of [false, true]) {
      const state = createGameState();
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(RENACIMIENTO, state, age, dev)).toBe('locked');
      for (let level = 1; level <= 11; level++) completeLevel(state, 'caballeros', level, 3, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(RENACIMIENTO, state, age, dev)).toBe('locked');
      completeLevel(state, 'caballeros', 12, 1, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(RENACIMIENTO, state, age, dev)).toBe('open');
    }
  });

  it('el final de los caballeros abre este mundo, a cualquier edad', () => {
    expect(hasNextWorld('caballeros', false)).toBe(true);
    for (const age of [3, 5, 8, undefined]) expect(opensAfter(RENACIMIENTO, 'caballeros', age, false)).toBe(true);
  });
});

describe('los 12 tramos (docs/MUNDO-9.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: Level) => boolean): number => levels.findIndex(has) + 1;

  it.each(levels.map((l, i) => [i + 1, l] as const))('el nivel %i cumple las reglas de diseño', (_n, l) => {
    expect(validateLevel(l)).toEqual([]);
  });

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { 'paint-studio': 'A', 'mirror-bridge': 'B', 'flying-machine': 'C', canvases: 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'paint-studio'], [4, 'mirror-bridge'], [7, 'flying-machine'], [9, 'canvases']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'colinas-cipreses', 'camino-carros', 'puerta-ciudad', 'mercado-colores', 'talleres', 'canal', 'puente-casas', 'jardin-setos', 'plaza-estatuas', 'tejados', 'andamios', 'cupula',
    ]);
    const crossed = RENACIMIENTO.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes y del mapa son dibujos de este mundo que se cargan', () => {
    expect(RENACIMIENTO.music).toBe('renacimiento-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
    for (const d of RENACIMIENTO.map.decor) expect(loaded).toContain(d.key);
  });

  it('escalones desde el 2, fosos desde el 4, plataformas desde el 5 y, a pie, fosos anchos desde el 6, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => l.spikes.some((z) => z.width > 1 && !inRun(l, z.x)))).toBe(6);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width >= 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('con alas en el 5, el 8, el 10, el 11 y el 12: un foso con aire caliente y páginas que coger', () => {
    expect(levels.map((l) => runs(l).length)).toEqual([0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1]);
    // Cada tramo es distinto: fosos y balcones.
    const shapes = levels.filter((l) => runs(l).length > 0).map((l) => JSON.stringify([...l.spikes, ...l.platforms].filter((o) => inRun(l, o.x)).sort((a, b) => a.x - b.x).map((o) => o.width)));
    expect(new Set(shapes).size).toBe(5);
    for (const l of levels) {
      for (const r of runs(l)) {
        expect(l.spikes.some((z) => inRun(l, z.x) && z.width >= DRAUGHT_FROM)).toBe(true);
        expect(pagesFor(r, l.spikes).length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('en todos hay bocetos que colorear, y no se repite la misma lista', () => {
    const lists = levels.map((l) => data<Sketch>(l, 'bocetos').map((s) => s.dibujo));
    for (const list of lists) {
      expect(list.length).toBeGreaterThanOrEqual(5);
      expect(new Set(list).size).toBe(list.length);
    }
    expect(new Set(lists.map((l) => l.join())).size).toBe(12);
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = RENACIMIENTO;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 12]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 5, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('el pintor abre la puerta en el 1, antes del primer reto, y en ninguno más', () => {
    expect(levels.flatMap((l, i) => (data<Painter>(l, 'pintor').length ? [i + 1] : []))).toEqual([1]);
    expect(data<Painter>(levels[0]!, 'pintor')[0]!.x).toBeLessThan(CHALLENGE_SHAPES['paint-studio'].zone(levels[0]!.challenges[0]!.x).from);
  });
});

describe('amigos, poder y mapa', () => {
  it('doce amigos distintos, ninguno de otro mundo, y un poder que nadie más tiene', () => {
    expect(new Set(RENACIMIENTO.friends).size).toBe(12);
    const others = WORLDS.filter((w) => w.id !== RENACIMIENTO.id);
    for (const f of RENACIMIENTO.friends!) for (const w of others) expect(w.friends ?? [], `${f} en ${w.id}`).not.toContain(f);
    for (const w of others) expect(w.power?.effect).not.toBe(RENACIMIENTO.power!.effect);
  });

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    const { map } = RENACIMIENTO;
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });
});

describe('el taller de la inventora', () => {
  it('reto A, pregunta, reto B, pregunta y reto C, sin el repaso', () => {
    expect(CASTLE.steps.map((s) => ('challenge' in s ? s.challenge : '?'))).toEqual(['paint-studio', '?', 'mirror-bridge', '?', 'flying-machine']);
    expect(castleChallenges(CASTLE)).toEqual(['paint-studio', 'mirror-bridge', 'flying-machine']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('workshop-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla de las alas, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, RENACIMIENTO)).toBe('locked');
    completeLevel(state, 'renacimiento', 12, 1, 0);
    expect(castleStatus(state, RENACIMIENTO)).toBe('open');
    winMedal(state, 'renacimiento', 0);
    expect(castleStatus(state, RENACIMIENTO)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los retos en el nivel', () => {
  it.each(['paint-studio', 'mirror-bridge', 'flying-machine', 'canvases'] as const)('%s no se salta, ni desde el último bloque', (kind) => {
    expect(CHALLENGE_SHAPES[kind].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('unas alas que acaban junto a un reto se avisan con el nivel y el tramo', () => {
    const l = levels[4]!;
    const errors = validateLevel({ ...l, features: l.features!.map((f) => (f.kind === 'alas' ? { ...f, data: runs(l).map((r) => ({ ...r, fin: r.fin + 4 })) } : f)) });
    expect(errors.some((e) => e.includes('nivel-5') && e.includes('alas[0]'))).toBe(true);
  });

  it('las campanas suben con lo que se cuenta', () => {
    const pitch = (index: number): number => {
      const layer = recipe('renacimiento-campana', { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (let i = 1; i < 10; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });

  it.each(['small', 'medium', 'big'] as const)('los lienzos del patio, %s: siempre hay camino', (band) => {
    for (const grade of [1, 2, 3] as Grade[]) {
      for (let seed = 1; seed <= 200; seed++) expect(stoneErrors(canvasesChallenge(band, createRng(seed), grade).canvases, PATIO)).toEqual([]);
    }
  });
});
