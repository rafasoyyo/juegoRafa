/** El caballo en el nivel (`horse.ts`): monta, galopa, ensarta anillas y se queda en el poste, donde el público las celebra. */

import Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BLUE, CREAM, GOLD, GOLD_DARK, GREEN, RED, WOOD_DARK, WOOD_LIGHT } from './art';
import { LANCE, ringsFor, SADDLE, spears, type HorseRide } from './horse';

/** Por detrás del zorro (10), que se hunde un poco en la silla; la lanza, por delante de todo. */
const HORSE_DEPTH = 10.5;
const LANCE_DEPTH = 11.6;
const BACK = 4.5;
const WIDTH = 196;
const GALLOP_HZ = 2.1;
const PETALS = 18;
const RIBBONS = [RED, GOLD, BLUE, GREEN, CREAM] as const;
const RING = 21;

interface Ride extends HorseRide {
  x0: number;
  x1: number;
  horse: Phaser.GameObjects.Image;
  rings: { x: number; up: number; image: Phaser.GameObjects.Image; order: number }[];
  crowd: Phaser.GameObjects.Image[];
  ribbons: Phaser.GameObjects.Image[];
  cheered: boolean;
}

export const horseView = featureView<HorseRide[]>((host, data) => {
  const { scene, fox, world } = host;
  const pits = world.spikes.map((z) => ({ x: z.x / TILE, width: z.width / TILE }));
  const ringImage = (): Phaser.GameObjects.Image =>
    bakeShared(scene, 'caballeros-aro', { x: -RING - 3, y: -RING - 3, width: 2 * RING + 6, height: 2 * RING + 8 }, (g) => {
      g.lineStyle(7, GOLD_DARK).strokeCircle(0, 2, RING - 3);
      g.lineStyle(6, GOLD).strokeCircle(0, 0, RING - 3);
      g.lineStyle(2, 0xfff1c0).strokeCircle(0, -1, RING - 1.5);
    });
  const ribbon = (k: number): Phaser.GameObjects.Image => {
    const color = RIBBONS[k % RIBBONS.length]!;
    return bakeShared(scene, `caballeros-cinta-${color}`, { x: -7, y: 0, width: 14, height: 66 }, (g) => {
      g.fillStyle(color).fillPoints([{ x: -7, y: 0 }, { x: 7, y: 0 }, { x: 7, y: 66 }, { x: 0, y: 54 }, { x: -7, y: 66 }] as Phaser.Math.Vector2[], true);
      g.fillStyle(0xffffff, 0.25).fillRect(-7, 0, 4, 58);
    });
  };

  const rides: Ride[] = data.map((r) => {
    const x0 = r.inicio * TILE;
    const x1 = r.fin * TILE;
    const ride: Ride = { ...r, x0, x1, crowd: [], ribbons: [], cheered: false, rings: [], horse: scene.add.image(x0, GROUND_TOP + 4, 'caballeros-caballo').setOrigin(0.5, 1).setDepth(HORSE_DEPTH) };
    ride.horse.setScale(WIDTH / ride.horse.width);
    ride.rings = ringsFor(r, pits).map((ring) => ({ ...ring, order: -1, image: ringImage().setPosition(ring.x, GROUND_TOP - ring.up).setDepth(LANCE_DEPTH - 0.1) }));
    // El público, medio cuerpo detrás de una valla con telas, y el poste con su barra de cintas.
    for (let k = 0; k < 4; k++) {
      const c = scene.add.image(x1 + 74 + k * 58, GROUND_TOP - 32, `caballeros-comensal-${k + 1}`).setOrigin(0.5, 1).setDepth(BACK);
      c.setScale(96 / c.height);
      ride.crowd.push(c);
    }
    const g = scene.add.graphics().setPosition(x1, GROUND_TOP).setDepth(BACK + 0.2);
    for (let k = 0; k < 6; k++) g.fillStyle(k % 2 ? RED : CREAM).fillRect(40 + k * 41, -46, 41, 46).fillTriangle(40 + k * 41, 0, 81 + k * 41, 0, 60 + k * 41, 4);
    g.fillStyle(WOOD_DARK).fillRoundedRect(34, -54, 258, 12, 5);
    g.fillStyle(WOOD_DARK).fillRoundedRect(-7, -236, 14, 240, 6);
    g.fillStyle(WOOD_LIGHT).fillRoundedRect(-7, -236, 7, 240, 4);
    g.fillStyle(WOOD_DARK).fillRoundedRect(-96, -226, 192, 11, 5);
    g.fillStyle(GOLD).fillCircle(0, -240, 10);
    bakePiece(scene, g, { x: -100, y: -252, width: 396, height: 258 });
    return ride;
  });

  const lance = scene.add.image(0, 0, 'caballeros-pica').setOrigin(0.36, 0.5).setDepth(LANCE_DEPTH).setDisplaySize(190, 11).setVisible(false);
  const petals = Array.from({ length: PETALS }, (_, k) => {
    const tint = RIBBONS[k % RIBBONS.length]!;
    return bakeShared(scene, `caballeros-petalo-${tint}`, { x: -7, y: -5, width: 14, height: 10 }, (g) => g.fillStyle(tint).fillEllipse(0, 0, 14, 9)).setDepth(LANCE_DEPTH).setVisible(false);
  });

  let riding: Ride | undefined;
  let caught = 0;
  let stride = 0;

  const cheer = (r: Ride): void => {
    r.cheered = true;
    audio.sfx('caballeros-trompeta');
    const won = r.rings.filter((ring) => ring.order >= 0).sort((a, b) => a.order - b.order);
    // Cada anilla deja en la barra una cinta.
    won.forEach((ring, k) => {
      const at = r.x1 - 88 + (k * 176) / Math.max(1, won.length - 1 || 1);
      scene.tweens.killTweensOf(ring.image);
      scene.tweens.add({ targets: ring.image, x: won.length === 1 ? r.x1 : at, y: GROUND_TOP - 214, scale: 0.55, delay: k * 70, duration: 380, ease: 'Sine.easeInOut' });
      const strip = ribbon(k).setPosition(won.length === 1 ? r.x1 - 30 : at, GROUND_TOP - 210).setDepth(BACK + 0.3).setScale(1, 0);
      r.ribbons.push(strip);
      scene.tweens.add({ targets: strip, scaleY: 1, delay: 330 + k * 70, duration: 260, ease: 'Back.easeOut', onStart: () => audio.sfx('caballeros-laud', { index: k }) });
    });
    for (const [k, c] of r.crowd.entries()) scene.tweens.add({ targets: c, y: c.y - 16, delay: k * 60, duration: 190, yoyo: true, repeat: 4, ease: 'Sine.easeOut' });
    petals.forEach((p, k) => {
      p.setVisible(true).setAlpha(1).setPosition(r.x1 + 60 + ((k * 53) % 230), GROUND_TOP - 110);
      scene.tweens.add({ targets: p, x: p.x - 130 + ((k * 37) % 120), y: { from: GROUND_TOP - 120, to: GROUND_TOP - 280 - ((k * 29) % 90) }, angle: 200 + k * 40, delay: k * 35, duration: 620, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: p, alpha: 0, delay: 700 + k * 35, duration: 500, onComplete: () => p.setVisible(false) });
    });
  };

  const getOn = (r: Ride): void => {
    riding = r;
    caught = r.rings.filter((ring) => ring.order >= 0).length;
    host.hideLegs(true);
    host.lift(SADDLE);
    lance.setVisible(true);
    audio.sfx('caballeros-relincho');
  };
  const getOff = (): void => {
    const r = riding!;
    riding = undefined;
    host.hideLegs(false);
    host.lift(0);
    lance.setVisible(false);
    const done = fox.x > r.x1;
    r.horse.setTexture('caballeros-caballo').setPosition(done ? r.x1 - 30 : r.x0, GROUND_TOP + 4).setAngle(0).setFlipX(false).setAlpha(1);
    r.horse.setScale(WIDTH / r.horse.width);
    // Ya no corre: se queda por detrás de Rufo.
    if (done) r.horse.setDepth(BACK + 0.4);
    if (done && !r.cheered) cheer(r);
  };

  // Tras la física, como lo que Rufo lleva puesto.
  const follow = (): void => {
    const r = riding;
    if (!r) return;
    const side = fox.flipX ? 1 : -1;
    const { body } = fox;
    const moving = !host.grounded || Math.abs(body.velocity.x) > 40;
    const key = moving ? 'caballeros-caballo-salta' : 'caballeros-caballo';
    if (r.horse.texture.key !== key) r.horse.setTexture(key).setScale(WIDTH / r.horse.width);
    const beat = Math.sin(stride);
    const air = host.grounded ? 0 : Phaser.Math.Clamp(body.velocity.y / 900, -1, 1);
    r.horse.setPosition(fox.x, fox.y + (moving ? 2 - Math.abs(beat) * 7 : 4)).setFlipX(side < 0).setAngle(side * (host.grounded ? (moving ? beat * 3 : 0) : air * 12)).setAlpha(fox.alpha).setDepth(HORSE_DEPTH);
    lance.setPosition(fox.x + side * 30, fox.y - LANCE.up).setFlipX(side < 0).setOrigin(side < 0 ? 0.64 : 0.36, 0.5).setAngle(side * (host.grounded ? beat * 1.5 : air * 8));
    for (const ring of r.rings) if (ring.order >= 0) ring.image.setPosition(fox.x + side * (LANCE.ahead - 18 - ring.order * 9), fox.y - LANCE.up);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));

  return {
    update(time, delta) {
      if (riding && (fox.x < riding.x0 || fox.x > riding.x1)) getOff();
      if (!riding) {
        for (const r of rides) if (fox.x >= r.x0 && fox.x <= r.x1) getOn(r);
      }
      const r = riding;
      if (!r) return;
      const was = stride;
      if (host.grounded && Math.abs(fox.body.velocity.x) > 40) stride += (delta / 1000) * GALLOP_HZ * Math.PI * 2;
      // Un golpe de cascos por zancada.
      if (Math.floor(was / Math.PI) !== Math.floor(stride / Math.PI)) audio.sfx('caballeros-casco');
      const side = fox.flipX ? 1 : -1;
      const feet = GROUND_TOP - fox.body.bottom;
      for (const ring of r.rings) {
        if (ring.order >= 0) continue;
        // Las que esperan brillan un poco: se ensanchan y se estrechan, como girando.
        ring.image.scaleX = 0.72 + 0.28 * Math.sin(time / 260 + ring.x);
        if (r.cheered || !spears(ring, fox.x, feet, side)) continue;
        ring.order = caught++;
        ring.image.setScale(0.42, 0.9);
        audio.sfx('caballeros-anilla', { index: ring.order });
      }
    },
  };
});
