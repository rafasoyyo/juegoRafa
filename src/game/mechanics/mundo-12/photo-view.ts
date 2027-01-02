/** La cámara de los recuerdos en el nivel (`photo.ts`): al tocar su botón saltando, un destello y la foto de Rufo en esa época. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { session } from '../../state';
import { bakePiece, bakeShared } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { BAD, BRASS, BRASS_DARK, CREAM, CREAM_DARK, drawGlow, GLOW, MINT, NIGHT, PAPER, PAPER_EDGE, picture, sparks, STEEL_DARK } from './art';
import { SHUTTER_HALF, SHUTTER_UP, type PhotoSpot } from './photo';

/** Por detrás de Rufo. */
const DEPTH = 4;
const PHOTO = { w: 168, h: 184, pad: 11 } as const;
/** Cielo y suelo de cada foto: los de la época, ya a todo color. */
const SCENE: readonly (readonly [number, number])[] = [
  [0xa9dcef, 0x8cc77a], [0xa6d5ee, 0x7fb98a], [0xf2b79a, 0x7a6f86], [0xbcd3ea, 0xf3f6fa], [0xf9dfa0, 0xe2b768], [0xf6cfa4, 0xc2b077],
  [0xa8dbd6, 0xe4d3a6], [0xb9cfe0, 0x86a867], [0xf6dcab, 0xc7a874], [0xe8b98f, 0x8f7a70], [0x3a3d7a, 0x6d6aa8], [0x22315f, 0x4a5b86],
];

export const photoView = featureView<PhotoSpot[]>(({ scene, fox }, data) => {
  const views = data.map((spot) => {
    const x = spot.x * TILE;
    const top = GROUND_TOP - SHUTTER_UP;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    // Poste, cámara de fuelle con su lente y el botón por debajo.
    g.fillStyle(STEEL_DARK).fillRect(x - 46, top - 60, 9, SHUTTER_UP + 60).fillRoundedRect(x - 62, GROUND_TOP - 12, 42, 16, 5);
    g.fillStyle(CREAM_DARK).fillRoundedRect(x - 50, top - 88, 104, 68, 12).fillStyle(CREAM).fillRoundedRect(x - 50, top - 92, 104, 64, 12);
    g.fillStyle(BRASS_DARK).fillRoundedRect(x - 26, top - 106, 40, 16, 5);
    g.fillStyle(BRASS).fillCircle(x + 12, top - 60, 25).fillStyle(NIGHT).fillCircle(x + 12, top - 60, 18).fillStyle(0x3c5a93).fillCircle(x + 7, top - 65, 7);
    g.fillStyle(MINT).fillCircle(x - 34, top - 78, 5);
    bakePiece(scene, g, { x: x - 64, y: top - 108, width: 124, height: SHUTTER_UP + 114 });
    const button = bakeShared(scene, 'ia-disparador', { x: -32, y: -24, width: 64, height: 26 }, (b) => b.fillStyle(0xa93029).fillRoundedRect(-27, -22, 54, 22, 9).fillStyle(BAD).fillRoundedRect(-27, -24, 54, 17, 8)).setPosition(x, top).setDepth(DEPTH);
    const glow = drawGlow(scene, x, top - 6, 90).setDepth(DEPTH - 1).setAlpha(0.5);

    const [sky, land] = SCENE[spot.recuerdo - 1] ?? SCENE[0]!;
    const { w, h, pad } = PHOTO;
    const paper = bakeShared(scene, `ia-foto-nivel-${spot.recuerdo}`, { x: -w / 2, y: -h / 2, width: w, height: h + 5 }, (b) => {
      b.fillStyle(PAPER_EDGE).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 8).fillStyle(PAPER).fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      b.fillStyle(sky).fillRect(-w / 2 + pad, -h / 2 + pad, w - 2 * pad, h - 3.4 * pad);
      b.fillStyle(land).fillRect(-w / 2 + pad, h / 2 - 4.9 * pad, w - 2 * pad, 2.5 * pad);
    });
    const place = picture(scene, `ia-recuerdo-${spot.recuerdo}`, 76).setPosition(36, -16);
    const friend = drawFox(scene, -30, h / 2 - 2.9 * pad, 'celebrate', session.outfit, 92);
    const photo = scene.add.container(x + 1.55 * TILE, top - 52, [paper, place, friend]).setDepth(DEPTH).setVisible(false);
    return { x, top, button, glow, photo, busy: false, shots: 0 };
  });
  const white = scene.add.rectangle(0, 0, 10, 10, 0xffffff).setOrigin(0).setScrollFactor(0).setDepth(30).setAlpha(0);

  const shoot = (v: (typeof views)[number]): void => {
    v.busy = true;
    v.shots++;
    audio.sfx('ia-foto');
    scene.tweens.add({ targets: v.button, y: v.top - 7, duration: 80, yoyo: true });
    // Un destello suave, no más de una vez por segundo.
    white.setDisplaySize(scene.cameras.main.width, scene.cameras.main.height).setAlpha(0.5);
    scene.tweens.add({ targets: white, alpha: 0, duration: 380, ease: 'Sine.easeOut' });
    sparks(scene, v.x + 12, v.top - 60, DEPTH + 2, GLOW);
    v.glow.setAlpha(0);
    const { photo } = v;
    scene.tweens.killTweensOf(photo);
    photo.setVisible(true).setScale(0.1).setAngle(-30);
    scene.tweens.add({ targets: photo, scale: 1, angle: v.shots % 2 ? 5 : -4, delay: 260, duration: 420, ease: 'Back.easeOut', onStart: () => audio.sfx('ia-recuerdo', { index: v.shots }) });
    scene.time.delayedCall(1300, () => (v.busy = false));
  };
  return {
    update() {
      const { body } = fox;
      for (const v of views) if (!v.busy && Math.abs(body.center.x - v.x) < SHUTTER_HALF && GROUND_TOP - body.top > SHUTTER_UP) shoot(v);
    },
  };
});
