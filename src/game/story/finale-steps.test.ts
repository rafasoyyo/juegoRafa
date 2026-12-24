import { describe, expect, it } from 'vitest';
import { finaleTimeline, type FinaleStep } from './finale-steps';

const run = (): void => {};
const STEPS: FinaleStep[] = [
  { ms: 500, run },
  { ms: 1800, run },
  { ms: 1200, next: true, run },
];

describe('pasos del final', () => {
  it('van uno tras otro y el cierre llega tras el último', () => {
    const { steps, out } = finaleTimeline(STEPS, true);
    expect(steps.map((s) => s.at)).toEqual([0, 500, 2300]);
    expect(out).toBe(3500);
  });

  it('sin mundo siguiente, el paso que lo presenta no se ve y el final acaba antes', () => {
    const { steps, out } = finaleTimeline(STEPS, false);
    expect(steps.map((s) => s.at)).toEqual([0, 500]);
    expect(out).toBe(2300);
  });
});
