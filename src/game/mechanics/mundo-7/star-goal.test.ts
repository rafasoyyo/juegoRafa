import { describe, expect, it } from 'vitest';
import { paintedBands } from '../../map/rainbow-arc';
import { completeLevel, createGameState, finishWithoutStars, worldProgress } from '../../state';
import { markSeen, shouldPlayFinale } from '../../story/story';
import { kite, pointAngle, POINTS, whole } from './star-goal';

const WORLD = { id: 'arabes', levelCount: 12, finale: 'arabes-dome' };

describe('la estrella del mapa', () => {
  it('tiene 12 puntas, una por nivel, en el sentido del reloj desde arriba', () => {
    expect(pointAngle(1)).toBeCloseTo(-Math.PI / 2);
    // La 4 mira a la derecha: en la pantalla la y crece hacia abajo.
    expect(pointAngle(4)).toBeCloseTo(0);
    expect(pointAngle(7)).toBeCloseTo(Math.PI / 2);
    for (const l of [0, 13, 2.5]) expect(pointAngle(l)).toBeUndefined();
    for (let l = 2; l <= POINTS; l++) expect(pointAngle(l)! - pointAngle(l - 1)!).toBeCloseTo(Math.PI / 6);
  });

  it('cada punta toca a la siguiente', () => {
    for (let l = 1; l < POINTS; l++) {
      const [a, b] = [kite(pointAngle(l)!, 100), kite(pointAngle(l + 1)!, 100)];
      expect(a[3].x).toBeCloseTo(b[1].x);
      expect(a[3].y).toBeCloseTo(b[1].y);
    }
  });

  it('se completa solo con las 12, y el final se ve una vez', () => {
    const state = createGameState();
    finishWithoutStars(state, 0);
    expect(paintedBands(state, WORLD)).toEqual([]);
    worldProgress(state, WORLD.id).pending.add(1);
    expect(paintedBands(state, WORLD)).toEqual([1]);
    for (let l = 1; l <= 11; l++) completeLevel(state, WORLD.id, l, 3, 0);
    expect(whole(paintedBands(state, WORLD))).toBe(false);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
    completeLevel(state, WORLD.id, 12, 1, 0);
    expect(whole(paintedBands(state, WORLD))).toBe(true);
    expect(whole([1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toBe(false);
    expect(shouldPlayFinale(state, WORLD)).toBe(true);
    markSeen(state, 'final', WORLD.id);
    expect(shouldPlayFinale(state, WORLD)).toBe(false);
  });
});
