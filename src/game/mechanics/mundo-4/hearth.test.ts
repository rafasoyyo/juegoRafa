import { describe, expect, it } from 'vitest';
import { paintedBands } from '../../map/rainbow-arc';
import { finaleTimeline } from '../../story/finale-steps';
import { shouldPlayFinale, markSeen } from '../../story/story';
import { completeLevel, createGameState, finishWithoutStars, worldProgress } from '../../state';
import { burns, HEARTH_STONES, hearthStone, STONE_R } from './hearth';

const WORLD = { id: 'prehistoria', levelCount: 12, finale: 'prehistoria-hearth' };

describe('el hogar del mapa', () => {
  it('tiene 12 piedras que no se tapan, empezando por arriba y hacia la derecha', () => {
    expect(HEARTH_STONES).toHaveLength(12);
    HEARTH_STONES.forEach((a, i) =>
      HEARTH_STONES.slice(i + 1).forEach((b) => expect(Math.hypot((a.x - b.x) / STONE_R.x, (a.y - b.y) / STONE_R.y)).toBeGreaterThan(1.7)),
    );
    expect(hearthStone(1)!.x).toBeCloseTo(0);
    expect(hearthStone(1)!.y).toBeLessThan(0);
    expect(hearthStone(4)!.x).toBeGreaterThan(0.5);
    expect(hearthStone(13)).toBeUndefined();
  });

  it('piedras encendidas: ninguna, una pendiente o las 12; la leña arde solo con las 12', () => {
    const state = createGameState();
    expect(paintedBands(state, WORLD)).toEqual([]);
    finishWithoutStars(state, 0);
    expect(paintedBands(state, WORLD)).toEqual([]);
    worldProgress(state, WORLD.id).pending.add(1);
    expect(paintedBands(state, WORLD)).toEqual([1]);
    expect(burns(paintedBands(state, WORLD))).toBe(false);
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(burns(paintedBands(state, WORLD))).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(burns(paintedBands(state, WORLD))).toBe(true);
  });

  it('el final se ve una vez, al acabar los 12', () => {
    const state = createGameState();
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(shouldPlayFinale(state, WORLD)).toBe(true);
    markSeen(state, 'final', WORLD.id);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
  });

  it('sin mundo siguiente, el final acaba antes de las pirámides', () => {
    const steps = [{ ms: 100, run: () => {} }, { ms: 50, next: true, run: () => {} }];
    expect(finaleTimeline(steps, false)).toMatchObject({ out: 100 });
    expect(finaleTimeline(steps, true)).toMatchObject({ out: 150 });
  });
});
