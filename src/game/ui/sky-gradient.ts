import type Phaser from 'phaser';

/** Degradado vertical de 720 px de alto; se estira a lo ancho al usarlo. */
export function paintSky(scene: Phaser.Scene, key: string, stops: readonly (readonly [number, string])[]): void {
  const tex = scene.textures.createCanvas(key, 8, 720);
  if (!tex) return;
  const ctx = tex.context;
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 8, 720);
  tex.refresh();
}
