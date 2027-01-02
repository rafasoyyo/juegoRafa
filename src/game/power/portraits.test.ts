import { describe, expect, it, vi } from 'vitest';
import type Phaser from 'phaser';
import type { EnemyView } from '../enemies/enemy-views';
import type { Rect } from '../enemies/enemy-motion';
import { Portraits } from './portraits';
import { powerRule } from './world-power';

vi.mock('../audio/audio-engine', () => ({ audio: { sfx: vi.fn() } }));
vi.mock('../ui/bake', () => {
  const image: Record<string, unknown> = {};
  for (const name of ['setPosition', 'setDepth', 'setScale']) image[name] = () => image;
  return { bakeShared: () => image };
});

const scene = { tweens: { add: vi.fn() } } as unknown as Phaser.Scene;
const rival = (box: Rect): EnemyView & { gesture: ReturnType<typeof vi.fn> } => ({ boxes: () => [box], gesture: vi.fn() }) as never;
const fox = { x: 100, y: 500, width: 50, height: 80 };

describe('pincel: los rivales que toca se quedan en un retrato', () => {
  it('solo el del Renacimiento pinta', () => {
    expect(powerRule('paint').paints).toBe(true);
    expect(powerRule('bounce').paints).toBeUndefined();
  });

  it('pinta al que toca, una sola vez, y deja en paz al que está lejos', () => {
    const portraits = new Portraits(scene);
    const near = rival({ x: 155, y: 540, w: 40, h: 40 });
    const far = rival({ x: 400, y: 540, w: 40, h: 40 });
    for (let i = 0; i < 3; i++) portraits.paint([near, far], fox);
    expect([portraits.has(near), portraits.has(far)]).toEqual([true, false]);
    expect(near.gesture).toHaveBeenCalledTimes(1);
  });

  it('un rival escondido, sin caja que tocar, no se pinta', () => {
    const portraits = new Portraits(scene);
    const hidden = { boxes: () => [], gesture: vi.fn() } as unknown as EnemyView;
    portraits.paint([hidden], fox);
    expect(portraits.has(hidden)).toBe(false);
  });
});
