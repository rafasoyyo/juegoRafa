import { describe, expect, it } from 'vitest';
import { createRng } from '../../../learning/quiz/rng';
import { FOX_BODY } from '../../fox-body';
import { GRAVITY, JUMP_SPEED } from '../../level-course';
import { RUN_SPEED } from '../../levels/types';
import { overlaps, type Rect } from '../enemy-motion';
import { MIN_STRETCH } from '../enemy-layout';
import { EXAMPLE_MOTIONS } from './example/data';
import { asoma, boxOf, cae, emptyState, motionEnemy, picado, rueda, WARN_MIN_MS, type Motion, type MotionState, type Placement } from './motions';

const GROUND = 618;
const ALL = Object.entries(EXAMPLE_MOTIONS) as [string, Motion][];
const WIDE = { from: 1000, to: 1600 };
const rngOf = (seed: number): (() => number) => {
  const r = createRng(seed);
  return () => r.int(0, 9999) / 10000;
};
const at = (m: Motion, p: Placement, t: number, part = 0): MotionState => {
  const s = emptyState();
  m.state(t, p, part, s);
  return s;
};

/** ¿Llega corriendo al otro lado quien sale en `start`, saltando o no al llegar a `jumpX`? */
function crosses(m: Motion, p: Placement, start: number, jumpX: number | undefined): boolean {
  const reach = m.reach(p);
  const box: Rect = { x: 0, y: 0, w: 0, h: 0 };
  const from = reach.from - reach.half - 200;
  const end = reach.to + reach.half + 60;
  for (let t = 0; ; t += 1 / 60) {
    const x = from + RUN_SPEED * t;
    if (x > end) return true;
    const air = jumpX === undefined ? -1 : t - (jumpX - from) / RUN_SPEED;
    const up = air > 0 ? Math.max(0, JUMP_SPEED * air - (GRAVITY * air * air) / 2) : 0;
    const fox = { x: x - FOX_BODY.width / 2, y: GROUND - up - FOX_BODY.height, w: FOX_BODY.width, h: FOX_BODY.height };
    for (let i = 0; i < p.of; i++) {
      boxOf(m, at(m, p, start + t * 1000, i), GROUND, box);
      if (overlaps(fox, box)) return false;
    }
  }
}

describe.each(ALL)('movimiento «%s»', (_name, m) => {
  it('no se sale de su alcance ni del tramo, ni en el más corto', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const stretch = seed % 2 ? WIDE : { from: 1000, to: 1000 + Math.max(MIN_STRETCH, 2 * m.reach(m.place(WIDE, () => 0)).half) };
      const p = m.place(stretch, rngOf(seed));
      const r = m.reach(p);
      expect(r.from - r.half).toBeGreaterThanOrEqual(stretch.from - 1e-6);
      expect(r.to + r.half).toBeLessThanOrEqual(stretch.to + 1e-6);
      for (let t = 0; t < 2 * m.periodMs(p); t += 47) {
        for (let i = 0; i < p.of; i++) {
          const { x } = at(m, p, t, i);
          expect(x).toBeGreaterThanOrEqual(r.from - 1e-6);
          expect(x).toBeLessThanOrEqual(r.to + 1e-6);
        }
      }
    }
  });

  it('solo depende del tiempo: a 60 y a 120 Hz pasa por los mismos sitios', () => {
    const p = m.place(WIDE, rngOf(3));
    const reused = emptyState();
    for (let f = 0; f < 240; f++) {
      m.state(((2 * f + 1) * 1000) / 120, p, 0, reused);
      m.state(((2 * f) * 1000) / 120, p, 0, reused);
      expect(reused).toEqual(at(m, p, (f * 1000) / 60));
    }
  });

  it('se mueve sin saltos', () => {
    const p = m.place(WIDE, rngOf(5));
    let prev = at(m, p, 0);
    for (let t = 4; t < 2 * m.periodMs(p); t += 4) {
      const s = at(m, p, t);
      if (s.danger && prev.danger) expect(Math.hypot(s.x - prev.x, s.up - prev.up), `en ${t} ms`).toBeLessThan(10);
      prev = s;
    }
  });

  it('en cada ciclo hay un momento para pasar, corriendo o saltando', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const p = m.place(WIDE, rngOf(seed));
      const r = m.reach(p);
      let ways = 0;
      for (let start = 0; start < m.periodMs(p); start += 100) {
        const jumps: (number | undefined)[] = [undefined];
        for (let x = r.from - r.half - 150; x < r.to + r.half; x += 40) jumps.push(x);
        if (jumps.some((j) => crosses(m, p, start, j))) ways += 100;
      }
      // Un hueco de un parpadeo no vale.
      expect(ways).toBeGreaterThanOrEqual(400);
    }
  });
});

describe('aviso', () => {
  const body = { box: { w: 40, h: 40 } };
  const hasty: [string, Motion][] = [
    ['asoma', asoma({ ...body, hideMs: 900, warnMs: 0, outMs: 900 })],
    ['cae', cae({ ...body, height: 300, restMs: 900, warnMs: 100, fallMs: 400, downMs: 100, backMs: 500 })],
    ['rueda', rueda({ ...body, speed: 120, travel: 100, restMs: 500, warnMs: 0 })],
    ['picado', picado({ ...body, height: 300, travel: 150, restMs: 500, warnMs: 0, diveMs: 1200 })],
  ];
  it.each([...hasty, ...ALL.filter(([n]) => ['asoma', 'cae', 'martillo', 'rueda', 'picado'].includes(n))])('«%s» avisa 600 ms o más, sin pinchar, antes de cada peligro', (_n, m) => {
    const p = { ...m.place(WIDE, () => 0.5), phase: 0 };
    let warnedMs = 0;
    let strikes = 0;
    let before: MotionState | undefined;
    for (let t = 0; t < 3 * m.periodMs(p); t++) {
      const s = at(m, p, t);
      if (s.pose === 'warn') {
        expect(s.danger).toBe(false);
        warnedMs++;
      }
      if (s.pose === 'strike' && before?.pose !== 'strike') {
        expect(before?.pose).toBe('warn');
        expect(warnedMs).toBeGreaterThanOrEqual(WARN_MIN_MS - 2);
        strikes++;
        warnedMs = 0;
      }
      before = s;
    }
    expect(strikes).toBeGreaterThanOrEqual(2);
  });
});

it('la entrada de un mundo lleva su nombre, y su alcance sale del movimiento', () => {
  const m = EXAMPLE_MOTIONS.patrulla;
  const entry = motionEnemy('oca', m);
  const e = entry.spawn(WIDE, 0, 0, () => 0.5);
  expect(e.kind).toBe('oca');
  expect(entry.reach(e)).toEqual(m.reach(e));
});
