/**
 * Dibujos que solo usa una escena (el amigo de un nivel, los muebles de la madriguera): se cargan en su `preload`
 * y se sueltan al cerrarla, como pide la spec `performance`.
 */

import Phaser from 'phaser';

export interface SceneSvg {
  key: string;
  /** Archivo dentro de `assets/svg/`, sin la extensión. */
  file: string;
  width: number;
  height?: number;
}

export function loadSceneSvgs(scene: Phaser.Scene, assets: readonly SceneSvg[]): void {
  for (const a of assets) {
    if (!scene.textures.exists(a.key)) scene.load.svg(a.key, `assets/svg/${a.file}.svg`, { width: a.width, height: a.height ?? a.width });
  }
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    for (const a of assets) if (scene.textures.exists(a.key)) scene.textures.remove(a.key);
  });
}
