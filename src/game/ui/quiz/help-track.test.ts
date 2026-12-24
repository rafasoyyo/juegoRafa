import type Phaser from 'phaser';
import { describe, expect, it, vi } from 'vitest';
import { HelpTrack } from './help-track';

function setup() {
  const tween = { stop: vi.fn() };
  const chain = { stop: vi.fn() };
  const timer = { remove: vi.fn() };
  const scene = { tweens: { add: () => tween, chain: () => chain }, time: { delayedCall: () => timer } };
  const object = { destroy: vi.fn() };
  const track = new HelpTrack(scene as unknown as Phaser.Scene);
  track.tween({ targets: object });
  track.chain({ tweens: [] });
  track.later(100, () => {});
  track.temp(object as unknown as Phaser.GameObjects.GameObject);
  return { track, tween, chain, timer, object };
}

describe('HelpTrack', () => {
  it('al cortar para las animaciones y las esperas y borra los dibujos, una sola vez', () => {
    const { track, tween, chain, timer, object } = setup();
    track.stop();
    track.stop();
    expect(tween.stop).toHaveBeenCalledTimes(1);
    expect(chain.stop).toHaveBeenCalledTimes(1);
    expect(timer.remove).toHaveBeenCalledExactlyOnceWith(false);
    expect(object.destroy).toHaveBeenCalledTimes(1);
  });

  it('al olvidar no toca nada', () => {
    const { track, tween, object } = setup();
    track.clear();
    track.stop();
    expect(tween.stop).not.toHaveBeenCalled();
    expect(object.destroy).not.toHaveBeenCalled();
  });
});
