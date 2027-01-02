/** Cuerdas de adornos que suenan (`melody.ts`): faroles, cascabeles o azulejos, según el paisaje. */

import Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { COBALT, drawGlow, GOLD, GOLD_DARK, INK, LIGHT, paintStar, WHITE, WOOD, WOOD_DARK } from './art';
import { NOTE_MAX, phrases, pitchOf, POST, type Note } from './melody';

const ROPE = (NOTE_MAX + 0.75) * TILE;
/** Detrás de Rufo. */
const DEPTH = 6;
const REACH = 44;
/** Un mismo adorno no vuelve a sonar hasta pasado este tiempo. */
const AGAIN_MS = 500;

type Look = 'bell' | 'lamp' | 'tile';
const LOOKS: Partial<Record<string, Look>> = {
  dunas: 'bell',
  oasis: 'bell',
  'camino-caravanas': 'bell',
  zoco: 'lamp',
  'callejas-noche': 'lamp',
  'observatorio-estrellas': 'lamp',
  'murallas-rojas': 'lamp',
};

function drawNote(scene: Phaser.Scene, look: Look): Phaser.GameObjects.Image {
  if (look === 'lamp') {
    const img = scene.add.image(0, 0, 'arabes-farol').setOrigin(0.5, 0.45);
    return img.setScale(66 / img.height);
  }
  const box = { x: -30, y: -32, width: 60, height: 66 };
  if (look === 'bell') {
    return bakeShared(scene, 'arabes-cascabel', box, (g) => {
      g.fillStyle(GOLD_DARK).fillCircle(0, -24, 7).fillCircle(0, 3, 26);
      g.fillStyle(GOLD).fillCircle(0, 0, 26);
      g.fillStyle(LIGHT).fillCircle(-9, -9, 8);
      g.fillStyle(INK).fillRoundedRect(-16, 7, 32, 5, 2).fillCircle(0, 15, 5);
    });
  }
  return bakeShared(scene, 'arabes-azulejo-colgado', box, (g) => {
    g.fillStyle(GOLD_DARK).fillCircle(0, -26, 5);
    g.fillStyle(COBALT).fillRoundedRect(-25, -24, 50, 50, 8);
    g.fillStyle(WHITE).fillRoundedRect(-21, -20, 42, 42, 5);
    paintStar(g, 0, 1, 18, COBALT);
    paintStar(g, 0, 1, 9, GOLD);
  });
}

export const melodyView = featureView<Note[]>(({ scene, fox, world }, data) => {
  const look = LOOKS[world.ambient] ?? 'tile';
  const groups = phrases(data).map((ids) => {
    const notes = ids.map((i) => data[i]!);
    const [x0, x1] = [(notes[0]!.x - POST) * TILE, (notes[notes.length - 1]!.x + POST) * TILE];
    const w = x1 - x0;
    // La cuerda entre dos postes y los hilos de los que cuelga cada adorno.
    const sag = (x: number): number => -ROPE + 26 * Math.sin((Math.PI * (x - x0)) / w);
    const g = scene.add.graphics().setPosition(x0, GROUND_TOP).setDepth(DEPTH - 1);
    for (const x of [0, w]) {
      g.fillStyle(WOOD_DARK).fillRoundedRect(x - 6, -ROPE - 14, 12, ROPE + 18, 4);
      g.fillStyle(WOOD).fillRoundedRect(x - 6, -ROPE - 14, 7, ROPE + 18, 4);
      g.fillStyle(GOLD).fillCircle(x, -ROPE - 16, 8);
    }
    g.lineStyle(4, WOOD_DARK);
    g.beginPath().moveTo(0, -ROPE);
    for (let k = 1; k <= 24; k++) g.lineTo((w * k) / 24, sag(x0 + (w * k) / 24));
    g.strokePath();
    g.lineStyle(2.5, WOOD_DARK);
    for (const n of notes) g.lineBetween(n.x * TILE - x0, sag(n.x * TILE), n.x * TILE - x0, -n.height * TILE - 24);
    bakePiece(scene, g, { x: -12, y: -ROPE - 26, width: w + 24, height: ROPE + 34 });
    return notes.map((n) => {
      const [x, y] = [n.x * TILE, GROUND_TOP - n.height * TILE];
      const glow = drawGlow(scene, x, y, 130).setDepth(DEPTH - 1).setAlpha(0);
      return { x, y, pitch: pitchOf(n.height), image: drawNote(scene, look).setPosition(x, y).setDepth(DEPTH), glow, at: -Infinity, lit: false };
    });
  });
  return {
    update(time) {
      const { body } = fox;
      for (const notes of groups) {
        // Fuera del tramo no hay nada que mirar.
        if (body.right < notes[0]!.x - REACH || body.x > notes[notes.length - 1]!.x + REACH) continue;
        for (const n of notes) {
          const near = Math.abs(body.center.x - n.x) < REACH && body.y < n.y + 30 && body.bottom > n.y - 30;
          if (!near) continue;
          if (time - n.at < AGAIN_MS) {
            n.at = time;
            continue;
          }
          n.at = time;
          audio.sfx('arabes-laud', { index: n.pitch });
          const side = body.velocity.x < 0 ? -1 : 1;
          scene.tweens.killTweensOf([n.image, n.glow]);
          n.image.setAngle(0);
          scene.tweens.add({ targets: n.image, angle: { from: side * 24, to: 0 }, duration: 900, ease: 'Elastic.easeOut' });
          n.glow.setAlpha(1);
          scene.tweens.add({ targets: n.glow, alpha: 0.45, duration: 700 });
          if (n.lit) continue;
          n.lit = true;
          // La cuerda entera encendida: todas repiten la melodía, de izquierda a derecha.
          if (notes.every((o) => o.lit)) {
            notes.forEach((o, k) =>
              scene.time.delayedCall(420 + k * 130, () => {
                audio.sfx('arabes-laud', { index: o.pitch });
                const s = scene.add.image(o.x, o.y - 20, 'sparkle').setTint(LIGHT).setDepth(DEPTH + 1).setScale(0.5);
                scene.tweens.add({ targets: s, y: o.y - 74, scale: 1.3, angle: 90, alpha: 0, duration: 600, onComplete: () => s.destroy() });
              }),
            );
          }
        }
      }
    },
  };
});
