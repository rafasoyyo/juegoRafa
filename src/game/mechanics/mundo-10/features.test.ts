import { describe, expect, it } from 'vitest';
import { GRAVITY } from '../../level-course';
import { NORMAL_JUMP } from '../../levels/jump';
import { RUN_SPEED, TILE, type LevelData } from '../../levels/types';
import { BELT_SPEED, belts, beltShift, type Belt } from './belts';
import { BELL_UP, streetClocks } from './street-clock';
import { boards, SEAT_LOW, seatAt, SEATS, STEP_UP, WHEEL_PERIOD, wheels, type SeatState, type Wheel } from './wheels';

const level = (over: Partial<LevelData>): LevelData => ({ id: 'nivel-x', ambient: 'mina', length: 100, steps: [], platforms: [], blocks: [], spikes: [], challenges: [], features: [], ...over }) as unknown as LevelData;
const problems = (errors: readonly { problem: string }[]): string => errors.map((e) => e.problem).join(' ');

describe('cintas', () => {
  const belt: Belt = { x: 30, width: 6, dir: -1 };

  it('arrastra a menos de la mitad de la carrera: contra ella siempre se avanza', () => {
    expect(BELT_SPEED).toBeLessThan(RUN_SPEED / 2);
    // Un segundo corriendo a la derecha contra la cinta, a cualquier ritmo de pantalla.
    for (const fps of [30, 60, 120]) {
      let x = 31 * TILE;
      for (let k = 0; k < fps; k++) x += RUN_SPEED / fps + beltShift([belt], x, 1000 / fps);
      expect(x).toBeCloseTo(31 * TILE + RUN_SPEED - BELT_SPEED, 3);
    }
  });

  it('fuera de ella no mueve nada', () => {
    expect(beltShift([belt], 29.9 * TILE, 16)).toBe(0);
    expect(beltShift([belt], 36.1 * TILE, 16)).toBe(0);
    expect(beltShift([{ ...belt, dir: 1 }], 32 * TILE, 1000)).toBeCloseTo(BELT_SPEED);
  });

  it('avisa de las que no caben o llevan a un foso', () => {
    const errors = (data: Belt[], over: Partial<LevelData> = {}) => problems(belts.validate!(data, level(over)));
    expect(errors([belt])).toBe('');
    expect(errors([{ ...belt, dir: 2 }])).toContain('hacia 2');
    expect(errors([{ ...belt, width: 12 }])).toContain('mide 12');
    expect(errors([belt], { spikes: [{ x: 27, width: 1 }] })).toContain('foso');
    expect(errors([belt], { spikes: [{ x: 32, width: 1 }] })).toContain('foso');
    expect(errors([belt], { spikes: [{ x: 24, width: 2 }] })).toBe('');
    expect(errors([belt], { steps: [{ x: 33, width: 3, height: 1 }] })).toContain('escalón');
    expect(errors([belt, { x: 34, width: 4, dir: 1 }])).toContain('se monta');
  });

  it('deja suelo sin enemigos al salir', () => {
    expect(belts.zones([belt], level({}))[0]).toMatchObject({ from: 28, to: 36 });
  });
});

describe('ruedas', () => {
  const wheel: Wheel = { x: 40, radius: 1.4, dir: 1 };
  const at = (t: number, seat = 0): SeatState => seatAt(wheel, seat, t, { x: 0, up: 0 });

  it('repite la misma vuelta, sin saltos, y pasa junto al suelo sin tocarlo', () => {
    let low = Infinity;
    let high = 0;
    for (let t = 0; t < WHEEL_PERIOD; t += 16) {
      const a = at(t);
      expect(at(t + 3 * WHEEL_PERIOD).up).toBeCloseTo(a.up, 6);
      expect(Math.hypot(at(t + 16).x - a.x, at(t + 16).up - a.up)).toBeLessThan(1.5);
      low = Math.min(low, a.up);
      high = Math.max(high, a.up);
    }
    expect(low).toBeCloseTo(SEAT_LOW, 0);
    expect(low).toBeLessThan(STEP_UP);
    expect(high).toBeCloseTo(SEAT_LOW + 2 * 1.4 * TILE, 0);
  });

  /** Una vuelta entera de pie en la plataforma: cada paso cae un poco, se apoya y se mueve con ella. */
  const ride = (fps: number): { gap: number; top: number } => {
    const ms = 1000 / fps;
    const start = WHEEL_PERIOD / 2;
    let feet = at(start).up;
    let gap = 0;
    let top = 0;
    for (let t = start; t < start + WHEEL_PERIOD; t += ms) {
      // El apoyo para la caída del paso de física: los pies quedan donde estaba la plataforma.
      feet = Math.max(at(t).up, feet - (GRAVITY * ms * ms) / 1e6);
      gap = Math.max(gap, Math.abs(feet - at(t).up));
      feet += at(t + ms).up - feet;
      top = Math.max(top, feet);
    }
    return { gap, top };
  };

  it('a 30, 60 y 120 Hz lleva al mismo sitio y no se separa', () => {
    const tops = [30, 60, 120].map((fps) => {
      const { gap, top } = ride(fps);
      expect(gap).toBeLessThan(4);
      return top;
    });
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
  });

  it('recoge a quien cae sobre ella o está al pie, y deja pasar a quien sube saltando', () => {
    expect(boards(98, 110, 100, 99, 300, false)).toBe(true);
    expect(boards(60, 70, 100, 99, 300, false)).toBe(false);
    expect(boards(0, 0, SEAT_LOW, SEAT_LOW, 0, true)).toBe(true);
    expect(boards(0, 0, 90, 90, 0, true)).toBe(false);
    expect(boards(98, 90, 100, 99, -600, false)).toBe(false);
  });

  it('siempre hay una plataforma cerca del suelo en poco tiempo', () => {
    let wait = 0;
    let worst = 0;
    for (let t = 0; t < WHEEL_PERIOD; t += 50) {
      const near = Array.from({ length: SEATS }, (_, k) => at(t, k).up).some((up) => up <= STEP_UP);
      wait = near ? 0 : wait + 50;
      worst = Math.max(worst, wait);
    }
    expect(worst).toBeLessThan(2500);
  });

  it('solo cerca de ella se llega más alto', () => {
    const jump = (x: number) => wheels.jumpAt!([wheel], x, NORMAL_JUMP);
    expect(jump(43).rise).toBeCloseTo(NORMAL_JUMP.rise + SEAT_LOW + 1.4 * TILE);
    expect(jump(43)).toBe(jump(40));
    expect(jump(50)).toBe(NORMAL_JUMP);
  });

  it('avisa de las que no caben', () => {
    const errors = (data: Wheel[], over: Partial<LevelData> = {}) => problems(wheels.validate!(data, level(over)));
    expect(errors([wheel])).toBe('');
    expect(errors([{ ...wheel, radius: 3 }])).toContain('radio');
    expect(errors([wheel, { ...wheel, x: 43 }])).toContain('se monta');
    expect(errors([wheel], { spikes: [{ x: 41, width: 1 }] })).toContain('foso');
    expect(errors([wheel], { platforms: [{ x: 41.5, width: 3, height: 2 }] })).toContain('plataforma');
    expect(errors([wheel], { steps: [{ x: 41, width: 3, height: 1 }] })).toContain('escalón');
    expect(errors([wheel], { blocks: [{ x: 40, row: 'low' }] })).toContain('bloque');
  });
});

describe('relojes del camino', () => {
  it('la campana se toca saltando y no de pie', () => {
    const head = 87;
    const jump = NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity);
    expect(BELL_UP).toBeGreaterThan(head + 60);
    expect(head + jump).toBeGreaterThan(BELL_UP + 30);
  });

  it('avisa de los que no caben', () => {
    const errors = (x: number, hora: number, over: Partial<LevelData> = {}) => problems(streetClocks.validate!([{ x, hora }], level(over)));
    expect(errors(20, 3)).toBe('');
    expect(errors(20, 13)).toContain('las 13');
    expect(errors(20, 3, { blocks: [{ x: 20.5, row: 'low' }] })).toContain('bloque');
    expect(errors(20, 3, { spikes: [{ x: 21, width: 1 }] })).toContain('foso');
  });
});
