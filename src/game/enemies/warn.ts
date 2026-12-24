import type Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import type { SfxName } from '../audio/sfx';

/** Suena `name` y tiembla un poco la pantalla solo si `x` está a la vista (o casi). */
export function warn(scene: Phaser.Scene, x: number, name: SfxName, shake: number): void {
  const view = scene.cameras.main.worldView;
  if (x < view.x - 200 || x > view.right + 200) return;
  audio.sfx(name);
  if (shake > 0) scene.cameras.main.shake(shake, 0.003);
}
