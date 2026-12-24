import { describe, expect, it } from 'vitest';
import { MAX_VELOCITY, PLATFORM_BODY } from './level-course';
import { MAX_STEP_MS, stepCount } from './physics-steps';

describe('pasos de la física', () => {
  it('a 60, 90 y 120 Hz da un solo paso por fotograma', () => {
    for (const hz of [60, 90, 120]) expect(stepCount(1000 / hz)).toBe(1);
  });

  it('un fotograma sin tiempo sigue siendo un paso', () => {
    expect(stepCount(0)).toBe(1);
  });

  it('en un fotograma largo, Rufo nunca cae en un paso más que el grosor de una plataforma', () => {
    for (let delta = 1; delta <= 1000; delta++) {
      const step = delta / stepCount(delta);
      expect(step).toBeLessThanOrEqual(MAX_STEP_MS);
      expect((MAX_VELOCITY.y * step) / 1000).toBeLessThan(PLATFORM_BODY);
    }
  });
});
