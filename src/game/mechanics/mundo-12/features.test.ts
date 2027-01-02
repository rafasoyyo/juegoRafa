import { describe, expect, it } from 'vitest';
import { NORMAL_JUMP } from '../../levels/jump';
import { TILE, type LevelData } from '../../levels/types';
import { BUTTON_HALF, BUTTON_UP, companions, highX, pushes, ROBOT_H, robotX, ROBOT_JUMP, STEP_LOW, stepX, type Companion } from './companion';
import { photoSpots, SHUTTER_UP } from './photo';
import { waking } from './wake';

const level = (over: Partial<LevelData>): LevelData => ({ id: 'nivel-x', ambient: 'recuerdo-rio', length: 100, steps: [], platforms: [], blocks: [], spikes: [], challenges: [], features: [], ...over }) as unknown as LevelData;
const problems = (errors: readonly { problem: string }[]): string => errors.map((e) => e.problem).join(' ');
const jumpUp = NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity);

describe('el robot que imita', () => {
  const c: Companion = { x: 30, width: 8, boton: 35 };
  const high = { x: highX(c), width: 4, height: 2.8 };

  it('pulsa su botón si salta debajo, y de pie o lejos no', () => {
    const top = jumpUp * ROBOT_JUMP;
    expect(ROBOT_H + top).toBeGreaterThan(BUTTON_UP);
    for (const half of Object.values(BUTTON_HALF)) {
      expect(pushes(c, 35 * TILE, top, half)).toBe(true);
      expect(pushes(c, 35 * TILE, 0, half)).toBe(false);
      expect(pushes(c, 35 * TILE + half + 1, top, half)).toBe(false);
    }
  });

  it('no se sale de su piso, vaya donde vaya Rufo', () => {
    for (const x of [0, 30, 34, 38, 90]) {
      expect(robotX(c, x * TILE)).toBeGreaterThan(c.x * TILE);
      expect(robotX(c, x * TILE)).toBeLessThan((c.x + c.width) * TILE);
    }
  });

  it('al piso alto se llega desde el escalón de luz, y solo cerca de él', () => {
    const jump = (x: number) => companions.jumpAt!([c], x, NORMAL_JUMP);
    expect(jump(stepX(c) + 1).rise).toBeCloseTo(NORMAL_JUMP.rise + STEP_LOW * TILE);
    expect(jump(stepX(c) + 1)).toBe(jump(highX(c)));
    expect(jump(32)).toBe(NORMAL_JUMP);
    expect(jump(60)).toBe(NORMAL_JUMP);
  });

  it('avisa de lo que estorba y de un piso alto que no vale', () => {
    const errors = (data: Companion[], over: Partial<LevelData> = {}) => problems(companions.validate!(data, level({ platforms: [high], ...over })));
    expect(errors([c])).toBe('');
    expect(errors([c], { platforms: [] })).toContain('falta el piso alto');
    expect(errors([c], { platforms: [{ ...high, height: 1.45 }] })).toContain('sin el robot');
    expect(errors([c], { platforms: [{ ...high, height: 4 }] })).toContain('ni con el escalón');
    expect(errors([{ ...c, boton: 30.5 }])).toContain('botón');
    expect(errors([c], { steps: [{ x: 33, width: 3, height: 1 }] })).toContain('escalón');
    expect(errors([c], { spikes: [{ x: 38.5, width: 1 }] })).toContain('foso');
    expect(errors([c], { blocks: [{ x: 34, row: 'low' }] })).toContain('bloque');
  });
});

describe('la cámara de los recuerdos', () => {
  it('el botón se toca saltando y no de pie', () => {
    const head = 87;
    expect(SHUTTER_UP).toBeGreaterThan(head + 60);
    expect(head + jumpUp).toBeGreaterThan(SHUTTER_UP + 30);
  });

  it('avisa de las que no caben', () => {
    const errors = (x: number, recuerdo: number, over: Partial<LevelData> = {}) => problems(photoSpots.validate!([{ x, recuerdo }], level(over)));
    expect(errors(20, 3)).toBe('');
    expect(errors(20, 13)).toContain('recuerdo 13');
    expect(errors(20, 3, { blocks: [{ x: 21, row: 'low' }] })).toContain('bloque');
    expect(errors(20, 3, { spikes: [{ x: 22, width: 1 }] })).toContain('foso');
  });
});

it('el robot del principio aparta a los rivales', () => {
  expect(waking.zones([{ x: 21 }], level({}))[0]).toMatchObject({ from: 20, to: 24.2 });
});
