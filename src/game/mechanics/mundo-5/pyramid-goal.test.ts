import { describe, expect, it } from 'vitest';
import { paintedBands } from '../../map/rainbow-arc';
import { completeLevel, createGameState, finishWithoutStars, worldProgress } from '../../state';
import { markSeen, shouldPlayFinale } from '../../story/story';
import { BLOCK, BLOCKS, crowned, PYRAMID_BLOCKS, pyramidBlock, TIP, TIP_Y } from './pyramid-goal';

const WORLD = { id: 'egipto', levelCount: 12, finale: 'egipto-pyramid' };

describe('la pirámide del mapa', () => {
  it('tiene 12 bloques que no se tapan, de abajo arriba, cada uno apoyado en los de debajo', () => {
    expect(BLOCKS).toBe(12);
    PYRAMID_BLOCKS.forEach((a, i) => {
      for (const b of PYRAMID_BLOCKS.slice(i + 1)) {
        expect(Math.abs(a.x - b.x) > BLOCK.w - 1e-6 || Math.abs(a.y - b.y) > BLOCK.h - 1e-6).toBe(true);
        expect(b.y).toBeLessThanOrEqual(a.y);
      }
      if (i >= 6) expect(PYRAMID_BLOCKS.slice(0, i).some((b) => b.y > a.y && Math.abs(b.x - a.x) < BLOCK.w)).toBe(true);
    });
    expect(pyramidBlock(0)).toBeUndefined();
    expect(pyramidBlock(13)).toBeUndefined();
    // Con la punta mide justo su alto.
    expect(TIP.h - TIP_Y).toBeLessThanOrEqual(1);
  });

  it('bloques puestos: ninguno, uno pendiente o los 12; la punta, solo con los 12', () => {
    const state = createGameState();
    finishWithoutStars(state, 0);
    expect(paintedBands(state, WORLD)).toEqual([]);
    worldProgress(state, WORLD.id).pending.add(1);
    expect(paintedBands(state, WORLD)).toEqual([1]);
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(crowned(paintedBands(state, WORLD))).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(crowned(paintedBands(state, WORLD))).toBe(true);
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
});
