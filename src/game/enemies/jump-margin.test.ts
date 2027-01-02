import { describe, expect, it } from 'vitest';
import { CRAB_BOX, CRAB_SPEED, FROG_BOX, HEDGEHOG_BOX, HEDGEHOG_SPEED, TREX_ART, TREX_BOX, TREX_SPEED, VOLCANO_BOX } from './enemy-motion';
import { JUMP_MARGIN_MS, jumpMarginMs, TAP_MARGIN_MS, TAP_MS } from './jump-margin';

/** Los que se pasan saltando, con su velocidad al andar. */
const JUMPED = [
  ['erizo', HEDGEHOG_BOX, HEDGEHOG_SPEED],
  ['cangrejo', CRAB_BOX, CRAB_SPEED],
  ['rana', FROG_BOX, 0],
  ['volcancito', VOLCANO_BOX, 0],
  ['tiranosaurio', TREX_BOX, TREX_SPEED],
] as const;

describe('margen para saltar', () => {
  it.each(JUMPED)('%s: parado, de frente y alejándose', (_name, box, speed) => {
    for (const away of [0, -speed, speed]) expect(jumpMarginMs(box, away)).toBeGreaterThanOrEqual(JUMP_MARGIN_MS);
  });

  it.each(JUMPED)('%s: parado, también con un toque corto', (_name, box) => {
    expect(jumpMarginMs(box, 0, TAP_MS)).toBeGreaterThanOrEqual(TAP_MARGIN_MS);
  });

  it('descubre una caja que apenas se puede saltar', () => {
    const old = { w: 120, h: 96 };
    expect(jumpMarginMs(old)).toBeLessThan(40);
    expect(jumpMarginMs(old, 55)).toBe(0);
    expect(jumpMarginMs(old, 0, TAP_MS)).toBe(0);
  });

  it('el tiranosaurio se dibuja más bajo que Rufo y más grande que su caja', () => {
    expect(TREX_ART.h).toBeLessThan(120);
    expect(TREX_BOX.h).toBeLessThan(TREX_ART.h);
    expect(TREX_BOX.w).toBeLessThan(TREX_ART.w);
  });
});
