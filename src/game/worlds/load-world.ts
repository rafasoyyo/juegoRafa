/**
 * Carga de lo que solo usa un mundo (spec `performance`). Se guarda un mundo a la vez: al abrir otro se
 * sueltan las texturas que ya no hacen falta. Lo llaman en `preload` las escenas de un mundo; si ya está
 * cargado, no cuesta nada.
 */

import Phaser from 'phaser';
import { COLORS, GAME_H } from '../config';
import { AMBIENTS, skyKey } from '../levels/ambients';
import { session } from '../state';
import { foxTexture } from '../ui/characters';
import { paintDecor } from '../ui/decor-art';
import { paintSky } from '../ui/sky-gradient';
import type { WorldDef } from './types';
import { svgKey, worldTextures } from './world-textures';

/** Si la carga tarda menos, no se enseña nada. */
const WAIT_MS = 150;
const HOP_MS = 170;

/** Texturas del mundo cargado. */
let held = new Set<string>();

/** Paisaje del mapa de un mundo: lo pinta `MapScene` y se suelta con lo demás. */
export function mapSkyKey(def: WorldDef): string {
  return `map-sky-${def.id}`;
}

export function loadWorld(scene: Phaser.Scene, def: WorldDef): void {
  const { svgs, decor, skies } = worldTextures(def);
  const next = new Set<string>([...svgs.map(svgKey), ...decor, ...skies.map(skyKey), mapSkyKey(def)]);
  const { textures } = scene;
  for (const key of held) if (!next.has(key) && textures.exists(key)) textures.remove(key);
  held = next;

  for (const key of decor) if (!textures.exists(key)) paintDecor(scene, key);
  for (const id of skies) if (!textures.exists(skyKey(id))) paintSky(scene, skyKey(id), AMBIENTS[id].sky);
  const missing = svgs.filter((a) => !textures.exists(svgKey(a)));
  if (missing.length === 0) return;
  for (const a of missing) scene.load.svg(svgKey(a), `assets/svg/${a.file}.svg`, { width: a.width, height: a.height ?? a.width });
  showWaiting(scene);
}

/** Rufo da saltitos en el sitio, sobre el blanco del fundido, hasta que llega todo. */
function showWaiting(scene: Phaser.Scene): void {
  const { width } = scene.scale;
  const cam = scene.cameras.main;
  cam.setBackgroundColor(COLORS.white);
  const size = 150;
  const fox = scene.add
    .image(width / 2, GAME_H * 0.6, foxTexture(scene, 'jump', size, session.outfit.color))
    .setDisplaySize(size, size)
    .setOrigin(0.5, 1)
    .setAlpha(0);
  scene.tweens.add({ targets: fox, alpha: 1, delay: WAIT_MS, duration: 120 });
  scene.tweens.add({ targets: fox, y: fox.y - 30, angle: { from: -4, to: 4 }, duration: HOP_MS, yoyo: true, repeat: -1 });
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    scene.tweens.killTweensOf(fox);
    fox.destroy();
    cam.setBackgroundColor('rgba(0,0,0,0)');
  });
}
