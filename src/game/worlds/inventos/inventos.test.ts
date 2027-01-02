import { describe, expect, it } from 'vitest';
import { createRng } from '../../../learning/quiz/rng';
import { ageBand, generateCastleQuiz } from '../../../learning/quiz';
import { recipe } from '../../audio/sfx';
import { castleChallenges, castleQuizPools, medalTexture } from '../../castle/castle';
import { courseFor, enemyCount, freeStretches } from '../../enemies/enemy-layout';
import { AMBIENTS } from '../../levels/ambients';
import { CHALLENGE_SHAPES } from '../../levels/challenge-shapes';
import { NORMAL_JUMP } from '../../levels/jump';
import { toWorld } from '../../levels/parse';
import type { ChallengeKind } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { WORLD_SVGS } from '../../mechanics/data';
import type { Belt } from '../../mechanics/mundo-10/belts';
import type { Driver } from '../../mechanics/mundo-10/driver';
import type { StreetClock } from '../../mechanics/mundo-10/street-clock';
import type { Wheel } from '../../mechanics/mundo-10/wheels';
import { castleStatus, completeLevel, createGameState, winMedal } from '../../state';
import { opensAfter, worldAccess } from '../access';
import { WORLDS } from '../registry';
import type { WorldDef } from '../types';
import { INVENTOS, CASTLE } from '.';

const { levels } = INVENTOS;
const [level] = levels;
type Level = (typeof levels)[number];
const has = <T>(l: Level, kind: string): T[] => (l.features?.find((f) => f.kind === kind)?.data as T[] | undefined) ?? [];

describe('la puerta de los inventos', () => {
  /** El Renacimiento se desarrolla en otra rama: hasta que llegue, aquí hace de él una copia. */
  const before: WorldDef = { ...INVENTOS, id: 'renacimiento' };
  const worlds = [...WORLDS.filter((w) => w.id !== 'renacimiento'), before];

  it('se abre al superar el nivel 12 del Renacimiento, sin atajo por edad, también en las previews', () => {
    for (const dev of [false, true]) {
      const state = createGameState();
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(INVENTOS, state, age, dev, worlds)).toBe('locked');
      for (let level = 1; level <= 11; level++) completeLevel(state, 'renacimiento', level, 3, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(INVENTOS, state, age, dev, worlds)).toBe('locked');
      completeLevel(state, 'renacimiento', 12, 1, 0);
      for (const age of [3, 5, 8, undefined]) expect(worldAccess(INVENTOS, state, age, dev, worlds)).toBe('open');
    }
  });

  it('en el juego publicado sin el Renacimiento se queda con candado', () => {
    const state = createGameState();
    completeLevel(state, 'caballeros', 12, 3, 0);
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(INVENTOS, state, age, false, WORLDS.filter((w) => w.id !== 'renacimiento'))).toBe('locked');
  });

  it('el final del Renacimiento abre este mundo, a cualquier edad', () => {
    for (const age of [3, 5, 8, undefined]) expect(opensAfter(INVENTOS, 'renacimiento', age, false)).toBe(true);
  });
});

describe('los 12 tramos (docs/MUNDO-10.md)', () => {
  /** Primer nivel que cumple algo. */
  const from = (has: (l: Level) => boolean): number => levels.findIndex(has) + 1;

  it('cada nivel lleva los retos de la tabla', () => {
    const K: Partial<Record<ChallengeKind, string>> = { gears: 'A', 'light-bridge': 'B', 'steam-train': 'C', 'factory-belt': 'D' };
    const mix = levels.map((l) => l.challenges.map((c) => K[c.kind] ?? '-').sort().join(''));
    expect(mix).toEqual(['AAA', 'AAA', 'AAA', 'AABB', 'BBBB', 'AABB', 'AACC', 'BBCC', 'ABCCD', 'BBCCD', 'ABCDD', 'ABCCD']);
  });

  it('Lalo enseña cada reto la primera vez que sale, y solo entonces', () => {
    const demos = levels.flatMap((l, i) => l.challenges.filter((c) => c.demo).map((c) => [i + 1, c.kind]));
    expect(demos).toEqual([[1, 'gears'], [4, 'light-bridge'], [7, 'steam-train'], [9, 'factory-belt']]);
    for (const [n, kind] of demos as [number, string][]) expect(levels[n - 1]!.challenges.find((c) => c.kind === kind)!.demo).toBe(true);
  });

  it('cada uno con su paisaje, los mismos y en el mismo orden que cruza el camino del mapa', () => {
    const ambients = levels.map((l) => l.ambient);
    expect(ambients).toEqual([
      'molino-agua', 'mina', 'via-tren', 'estacion', 'fabrica-telas', 'altos-hornos', 'esclusas', 'puente-hierro', 'invernadero-cristal', 'central-electrica', 'ciudad-iluminada', 'taller-cohete',
    ]);
    const crossed = INVENTOS.map.skyline!.map((s) => s.ambient);
    expect(crossed.filter((a, i) => a !== crossed[i - 1])).toEqual(ambients);
  });

  it('suena su propia melodía, y los adornos de los paisajes y del mapa son dibujos de este mundo que se cargan', () => {
    expect(INVENTOS.music).toBe('inventos-nivel');
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const l of levels) {
      const { plants } = AMBIENTS[l.ambient];
      expect(plants!.length, l.ambient).toBeGreaterThan(0);
      for (const p of plants!) expect(loaded).toContain(p.key);
    }
    for (const d of INVENTOS.map.decor) expect(loaded).toContain(d.key);
  });

  it('escalones desde el 2, fosos desde el 4, plataformas desde el 5 y fosos anchos desde el 7, más que nunca en el 11', () => {
    expect(from((l) => l.steps.length > 0)).toBe(2);
    expect(from((l) => l.spikes.length > 0)).toBe(4);
    expect(from((l) => l.platforms.length > 0)).toBe(5);
    expect(from((l) => l.spikes.some((z) => z.width > 1))).toBe(7);
    const wide = levels.map((l) => l.spikes.filter((z) => z.width >= 2).length);
    wide.forEach((n, i) => i !== 10 && expect(n, `nivel ${i + 1}`).toBeLessThan(wide[10]!));
  });

  it('cintas en el 5, 6, 9, 10, 11 y 12, a favor y en contra, y ruedas en el 8, 10, 11 y 12', () => {
    const levelsWith = (kind: string): number[] => levels.flatMap((l, i) => (has(l, kind).length ? [i + 1] : []));
    expect(levelsWith('cintas')).toEqual([5, 6, 9, 10, 11, 12]);
    expect(levelsWith('ruedas')).toEqual([8, 10, 11, 12]);
    for (const dir of [-1, 1]) {
      expect(levels.some((l) => has<Belt>(l, 'cintas').some((b) => b.dir === dir))).toBe(true);
      expect(levels.some((l) => has<Wheel>(l, 'ruedas').some((w) => w.dir === dir))).toBe(true);
    }
  });

  it('cada rueda sube a un piso con bloques al que no se llega saltando', () => {
    for (const l of levels) {
      for (const w of has<Wheel>(l, 'ruedas')) {
        const high = l.platforms.find((p) => p.x > w.x && p.x < w.x + 4);
        expect(high!.height).toBeGreaterThan(2);
        expect(l.blocks.some((b) => b.x > high!.x && b.x < high!.x + high!.width)).toBe(true);
      }
    }
  });

  it('un reloj con campana en cada nivel, que da su hora', () => {
    levels.forEach((l, i) => expect(has<StreetClock>(l, 'relojes').map((c) => c.hora)).toEqual([i + 1]));
  });

  it('los peligros suben de un nivel al siguiente, y siempre sobran tramos para repartir los rivales', () => {
    const { enemies } = INVENTOS;
    expect(levels.map((_, i) => enemyCount(enemies, i + 1))).toEqual([3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11, 12]);
    expect(levels.map((l) => l.spikes.length)).toEqual([0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
    levels.forEach((l, i) => expect(freeStretches(courseFor(toWorld(l))).length, `nivel ${i + 1}`).toBeGreaterThan(enemyCount(enemies, i + 1)));
  });

  it('la maquinista espera en el 1, antes de la primera puerta, y en ninguno más', () => {
    const drivers = levels.map((l) => has<Driver>(l, 'maquinista'));
    expect(drivers.flatMap((s, i) => (s.length ? [i + 1] : []))).toEqual([1]);
    expect(drivers[0]![0]!.x).toBeLessThan(CHALLENGE_SHAPES.gears.zone(level!.challenges[0]!.x).from);
  });
});

describe('amigos, poder y mapa', () => {
  it('doce amigos distintos, ninguno de otro mundo, y un poder que nadie más tiene', () => {
    expect(new Set(INVENTOS.friends).size).toBe(12);
    const others = WORLDS.filter((w) => w.id !== INVENTOS.id);
    for (const f of INVENTOS.friends!) {
      for (const w of others) expect(w.friends ?? [], `${f} en ${w.id}`).not.toContain(f);
    }
    for (const w of others) expect(w.power?.effect).not.toBe(INVENTOS.power!.effect);
  });

  it('dos pantallas con sitio para los 12 niveles y el castillo, de izquierda a derecha', () => {
    const { map } = INVENTOS;
    expect(map.screens).toBe(2);
    expect(map.nodes).toHaveLength(13);
    map.nodes.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(map.nodes[i]![0]));
    // Más abajo, el selector de mundos taparía sus estrellas.
    for (const [, y] of map.nodes) expect(y).toBeLessThanOrEqual(540);
  });
});

describe('la torre del reloj', () => {
  it('uno de cada reto A, B y C, y dos preguntas del mundo sin el repaso', () => {
    expect(castleChallenges(CASTLE)).toEqual(['gears', 'light-bridge', 'steam-train']);
    expect(castleQuizPools(CASTLE)).toHaveLength(2);
    for (const pool of castleQuizPools(CASTLE)) {
      expect(pool).toHaveLength(11);
      expect(pool).not.toContain('clock-review');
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

  it('se abre tras el nivel 12 y da siempre la medalla del engranaje, que también se ve fuera del mundo', () => {
    const state = createGameState();
    expect(castleStatus(state, INVENTOS)).toBe('locked');
    completeLevel(state, 'inventos', 12, 1, 0);
    expect(castleStatus(state, INVENTOS)).toBe('open');
    winMedal(state, 'inventos', 0);
    expect(castleStatus(state, INVENTOS)).toBe('done');
    for (const large of [false, true]) {
      const key = medalTexture(CASTLE, large);
      expect(WORLD_SVGS.find((a) => (a.key ?? a.file) === key)?.common, key).toBe(true);
    }
  });
});

describe('los retos en el nivel', () => {
  it.each(['gears', 'light-bridge', 'steam-train', 'factory-belt'] as const)('%s no se salta, ni desde el último bloque', (kind) => {
    expect(CHALLENGE_SHAPES[kind].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de la zona de la puerta se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada cosa que se cuenta suena más aguda que la anterior', () => {
    const pitch = (name: 'inventos-campana' | 'inventos-corriente', index: number): number => {
      const layer = recipe(name, { index }).layers[0]!;
      if (layer.kind !== 'tone') return 0;
      return typeof layer.freq === 'number' ? layer.freq : layer.freq[0]![1];
    };
    for (const name of ['inventos-campana', 'inventos-corriente'] as const) for (let i = 1; i < 9; i++) expect(pitch(name, i)).toBeGreaterThan(pitch(name, i - 1));
  });
});
