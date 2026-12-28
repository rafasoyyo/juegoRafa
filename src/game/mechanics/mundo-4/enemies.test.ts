import { describe, expect, it } from 'vitest';
import { createRng } from '../../../learning/quiz/rng';
import { courseFor, enemyCount, layoutEnemies, spawnReach } from '../../enemies/enemy-layout';
import { overlaps, type Rect } from '../../enemies/enemy-motion';
import { JUMP_MARGIN_MS, jumpMarginMs, TAP_MARGIN_MS, TAP_MS } from '../../enemies/jump-margin';
import { boxOf, emptyState, WARN_MIN_MS, type Motion, type Placement } from '../../enemies/motions/motions';
import { FOX_BODY } from '../../fox-body';
import { GRAVITY, JUMP_SPEED } from '../../level-course';
import { challengeZone } from '../../levels/challenge-shapes';
import { toWorld } from '../../levels/parse';
import { RUN_SPEED, TILE } from '../../levels/types';
import { PREHISTORIA } from '../../worlds/prehistoria';
import { CAVE_BAT, ICICLE, RAVEN, SABERTOOTH, WOOLLY_RHINO } from './enemies';

const GROUND = 618;
const WIDE = { from: 1000, to: 1700 };
/** El tramo libre más corto que dejan los recorridos: poco más de 3 baldosas. */
const SHORT = { from: 1000, to: 1000 + 3.2 * TILE };
const rngOf = (seed: number): (() => number) => {
  const r = createRng(seed);
  return () => r.int(0, 9999) / 10000;
};

/** ¿Pasa corriendo quien sale en `start`, saltando o no al llegar a `jumpX`? */
function crosses(m: Motion, p: Placement, start: number, jumpX?: number): boolean {
  const reach = m.reach(p);
  const s = emptyState();
  const box: Rect = { x: 0, y: 0, w: 0, h: 0 };
  const from = reach.from - reach.half - 200;
  for (let t = 0; ; t += 1 / 60) {
    const x = from + RUN_SPEED * t;
    if (x > reach.to + reach.half + 60) return true;
    const air = jumpX === undefined ? 0 : Math.max(0, t - (jumpX - from) / RUN_SPEED);
    const up = Math.max(0, JUMP_SPEED * air - (GRAVITY * air * air) / 2);
    const fox = { x: x - FOX_BODY.width / 2, y: GROUND - up - FOX_BODY.height, w: FOX_BODY.width, h: FOX_BODY.height };
    for (let i = 0; i < p.of; i++) {
      m.state(start + t * 1000, p, i, s);
      boxOf(m, s, GROUND, box);
      if (overlaps(fox, box)) return false;
    }
  }
}

/** Tiempo de cada ciclo, en ms, en el que se puede salir y pasar. */
function passable(m: Motion, p: Placement, jumping: boolean): number {
  const r = m.reach(p);
  const jumps: (number | undefined)[] = [undefined];
  if (jumping) for (let x = r.from - r.half - 150; x < r.to + r.half; x += 40) jumps.push(x);
  let ms = 0;
  for (let start = 0; start < m.periodMs(p); start += 100) if (jumps.some((j) => crosses(m, p, start, j))) ms += 100;
  return ms;
}

describe('enemigos de la prehistoria', () => {
  it('el rinoceronte lanudo se salta y el cuervo, que va solo, se pasa andando por debajo', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const p = RAVEN.place(WIDE, rngOf(seed));
      expect(p.of).toBe(1);
      expect(passable(RAVEN, p, false)).toBeGreaterThan(400);
      const rhino = WOOLLY_RHINO.place(WIDE, rngOf(seed));
      expect(passable(WOOLLY_RHINO, rhino, true)).toBeGreaterThan(WOOLLY_RHINO.periodMs(rhino) / 2);
    }
  });

  it('el carámbano y los murciélagos se pasan andando en más de un segundo de cada ciclo; el dientes de sable, saltando', () => {
    for (let seed = 1; seed <= 12; seed++) {
      expect(passable(ICICLE, ICICLE.place(WIDE, rngOf(seed)), false)).toBeGreaterThan(1000);
      expect(passable(CAVE_BAT, CAVE_BAT.place(WIDE, rngOf(seed)), false)).toBeGreaterThan(400);
      expect(passable(SABERTOOTH, SABERTOOTH.place(WIDE, rngOf(seed)), true)).toBeGreaterThan(1000);
    }
  });

  it('el rinoceronte y el dientes de sable se saltan con margen: parados, de frente, alejándose y con un toque corto', () => {
    for (const [m, speed] of [[WOOLLY_RHINO, 60], [SABERTOOTH, 40]] as const) {
      for (const away of [0, -speed, speed]) expect(jumpMarginMs(m.box, away)).toBeGreaterThanOrEqual(JUMP_MARGIN_MS);
      expect(jumpMarginMs(m.box, 0, TAP_MS)).toBeGreaterThanOrEqual(TAP_MARGIN_MS);
    }
  });

  it('también en un tramo corto se pasan todos', () => {
    for (let seed = 1; seed <= 12; seed++) {
      for (const m of [RAVEN, ICICLE, CAVE_BAT]) expect(passable(m, m.place(SHORT, rngOf(seed)), false)).toBeGreaterThan(400);
      for (const m of [WOOLLY_RHINO, SABERTOOTH]) expect(passable(m, m.place(SHORT, rngOf(seed)), true)).toBeGreaterThan(1000);
    }
  });

  it('el carámbano no sale de su columna, avisa antes de caer y solo pincha cayendo', () => {
    const p = ICICLE.place(WIDE, rngOf(1));
    const s = emptyState();
    let warned = 0;
    for (let t = 0; t < ICICLE.periodMs(p); t++) {
      ICICLE.state(t, p, 0, s);
      expect(s.x).toBe(p.x);
      expect(s.danger).toBe(s.pose === 'strike');
      if (s.pose === 'warn') warned++;
    }
    expect(warned).toBeGreaterThanOrEqual(WARN_MIN_MS);
  });

  it('cada uno sale desde su nivel, y nunca en la zona de un reto', () => {
    const from = { 'woolly-rhino': 1, raven: 2, icicle: 3, 'cave-bat': 5, sabertooth: 7 } as const;
    const seen = new Set<string>();
    PREHISTORIA.levels.forEach((level, i) => {
      const course = courseFor(toWorld(level));
      const zones = level.challenges.map(challengeZone);
      for (let seed = 1; seed <= 60; seed++) {
        const enemies = layoutEnemies(PREHISTORIA.enemies, i + 1, course, rngOf(seed));
        expect(enemies).toHaveLength(enemyCount(PREHISTORIA.enemies, i + 1));
        for (const e of enemies) {
          seen.add(e.kind);
          // Solo animales de este mundo: ni erizos ni abejas.
          expect(from).toHaveProperty(e.kind);
          expect(i + 1).toBeGreaterThanOrEqual(from[e.kind as keyof typeof from]);
          const r = spawnReach(e);
          for (const z of zones) expect(r.to + r.half <= z.from * TILE || r.from - r.half >= z.to * TILE).toBe(true);
        }
      }
    });
    for (const kind of Object.keys(from)) expect(seen).toContain(kind);
  });
});
