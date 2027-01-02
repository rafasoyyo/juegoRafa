import { describe, expect, it } from 'vitest';
import { paintedBands } from '../../map/rainbow-arc';
import { completeLevel, createGameState, finishWithoutStars, worldProgress } from '../../state';
import { markSeen, shouldPlayFinale } from '../../story/story';
import { ARCH, ARCHES, archX, flowing } from './aqueduct-goal';

const WORLD = { id: 'roma', levelCount: 12, finale: 'roma-fountain' };

describe('el acueducto del mapa', () => {
  it('tiene 12 arcos en fila, uno por nivel, pegados y centrados', () => {
    expect(ARCHES).toBe(12);
    for (let l = 2; l <= ARCHES; l++) expect(archX(l)! - archX(l - 1)!).toBeCloseTo(ARCH.w);
    expect(archX(1)! + archX(ARCHES)!).toBeCloseTo(0);
    for (const l of [0, 13, 1.5]) expect(archX(l)).toBeUndefined();
  });

  it('el agua corre solo con los 12 arcos', () => {
    const state = createGameState();
    finishWithoutStars(state, 0);
    expect(paintedBands(state, WORLD)).toEqual([]);
    worldProgress(state, WORLD.id).pending.add(1);
    expect(paintedBands(state, WORLD)).toEqual([1]);
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(flowing(paintedBands(state, WORLD))).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(flowing(paintedBands(state, WORLD))).toBe(true);
    // Un arco repetido no vale por el que falta.
    expect(flowing([1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(false);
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
