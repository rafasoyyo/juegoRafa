import { describe, expect, it } from 'vitest';
import { paintedBands } from '../../map/rainbow-arc';
import { completeLevel, createGameState, finishWithoutStars, worldProgress } from '../../state';
import { markSeen, shouldPlayFinale } from '../../story/story';
import { fullTable, SEATS, seatAt, TABLE } from './table';

const WORLD = { id: 'caballeros', levelCount: 12, finale: 'caballeros-banquet' };

describe('la mesa redonda del mapa', () => {
  it('tiene 12 sitios iguales, en el sentido del reloj desde arriba, y los estandartes no se tapan', () => {
    for (let l = 1; l <= SEATS; l++) {
      const a = seatAt(l)!;
      const b = seatAt((l % SEATS) + 1)!;
      expect(Math.hypot(a.x, a.y)).toBeCloseTo(TABLE.seat);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(TABLE.banner);
    }
    expect(seatAt(1)!.y).toBeLessThan(0);
    expect(seatAt(1)!.x).toBeGreaterThan(0);
    for (const l of [0, 13, 1.5]) expect(seatAt(l)).toBeUndefined();
  });

  it('está completa solo con los 12 estandartes, y entonces se ve el final una vez', () => {
    const state = createGameState();
    finishWithoutStars(state, 0);
    expect(paintedBands(state, WORLD)).toEqual([]);
    worldProgress(state, WORLD.id).pending.add(1);
    expect(paintedBands(state, WORLD)).toEqual([1]);
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(fullTable(paintedBands(state, WORLD))).toBe(false);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(fullTable(paintedBands(state, WORLD))).toBe(true);
    expect(shouldPlayFinale(state, WORLD)).toBe(true);
    markSeen(state, 'final', WORLD.id);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
    // Un estandarte repetido no vale por el que falta.
    expect(fullTable([1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(false);
  });
});
