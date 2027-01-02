/**
 * Bloques que se empujan en el juego (`pushables.ts`). El sillar es sólido y no se mueve solo: en cada fotograma
 * en que Rufo anda contra él, avanza un poco por delante y la física deja a Rufo pegado a su cara. Así nunca lo
 * aplasta ni lo atraviesa: siempre se aparta de él.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView, type FeatureHost } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShape } from '../../ui/bake';
import { GOLD, LIMESTONE_LINE, LIMESTONE_SHADE, OCHRE, SAND, SAND_LIGHT } from './art';
import { PUSH_W, pushedTo, pushing, type Pushable } from './pushables';

const W = PUSH_W * TILE;
/** Por delante de los escalones y por detrás del zorro. */
const DEPTH = 5;
const RAIL_H = 10;
const STOP_H = 30;
/** Cada cuánto suena el roce y sale polvo, en ms. */
const SCRAPE_MS = 260;
const MOTES = 4;
const MOTE_MS = 420;

/** Carril hundido en el suelo, con su guía dorada, y el tope al final. */
function drawRail(scene: Phaser.Scene, from: number, to: number): void {
  const width = to - from;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(0x7d5426).fillRoundedRect(0, 0, width, RAIL_H, 4);
  g.fillStyle(GOLD);
  for (let x = 12; x < width - 16; x += 26) g.fillRoundedRect(x, 3, 15, 4, 2);
  g.fillStyle(0x7f2b1a).fillRoundedRect(width, -STOP_H, 16, STOP_H + RAIL_H, 5);
  g.fillStyle(OCHRE).fillRoundedRect(width, -STOP_H, 11, STOP_H + RAIL_H - 3, 5);
  bakePiece(scene, g.setPosition(from, GROUND_TOP), { x: 0, y: -STOP_H, width: width + 16, height: STOP_H + RAIL_H });
}

/** Sillar de caliza con la flecha que dice hacia dónde se empuja. Su punto (0, 0) es la esquina de abajo a la izquierda. */
function drawSlab(scene: Phaser.Scene, h: number): Phaser.GameObjects.Image {
  const g = scene.add.graphics().setDepth(DEPTH);
  g.fillStyle(LIMESTONE_SHADE).fillRoundedRect(0, -h, W, h, 7);
  g.fillStyle(SAND).fillRoundedRect(0, -h, W, h - 7, 7);
  g.fillStyle(LIMESTONE_LINE).fillRoundedRect(0, -h, W * 0.17, h - 7, { tl: 7, tr: 0, bl: 7, br: 0 });
  g.fillStyle(SAND_LIGHT).fillRoundedRect(4, -h, W - 8, 8, 4);
  const y = -h / 2;
  const x = W * 0.34;
  g.fillStyle(OCHRE).fillRoundedRect(x, y - 5, W * 0.36, 10, 5);
  g.fillTriangle(x + W * 0.28, y - 19, x + W * 0.28, y + 19, x + W * 0.5, y);
  return bakePiece(scene, g, { x: 0, y: -h, width: W, height: h });
}

interface Slab {
  readonly stop: number;
  readonly h: number;
  left: number;
  readonly image: Phaser.GameObjects.Image;
  readonly zone: Phaser.GameObjects.Zone;
  readonly body: Phaser.Physics.Arcade.StaticBody;
}

function build(host: FeatureHost, p: Pushable): Slab {
  const { scene } = host;
  const left = p.x * TILE;
  const h = p.alto * TILE;
  drawRail(scene, left, p.tope * TILE + W);
  const image = drawSlab(scene, h).setPosition(left, GROUND_TOP);
  const zone = scene.add.zone(left + W / 2, GROUND_TOP - h / 2, W, h);
  scene.physics.add.existing(zone, true);
  host.solid(zone);
  return { stop: p.tope * TILE, h, left, image, zone, body: zone.body as Phaser.Physics.Arcade.StaticBody };
}

export const pushablesView = featureView<Pushable[]>((host, data) => {
  const { scene, fox } = host;
  const slabs = data.map((p) => build(host, p));
  const dot = bakeShape(scene, 14, 14, (g) => g.fillStyle(SAND_LIGHT).fillCircle(7, 7, 7));
  const motes = Array.from({ length: MOTES }, () => ({ image: scene.add.image(0, 0, dot).setDepth(DEPTH + 1).setVisible(false), born: -Infinity, x: 0 }));
  let next = 0;
  let scrapedAt = -Infinity;

  return {
    update(time, delta) {
      const { body } = fox;
      if (host.pressed.right && host.grounded) {
        for (const s of slabs) {
          if (s.left >= s.stop || !pushing(body, s.body)) continue;
          s.left = pushedTo(s.left, s.stop, delta);
          s.image.x = s.left;
          s.zone.x = s.left + W / 2;
          s.body.updateFromGameObject();
          if (time - scrapedAt >= SCRAPE_MS) {
            scrapedAt = time;
            audio.sfx('egipto-arrastre');
            const mote = motes[next++ % MOTES]!;
            mote.born = time;
            mote.x = s.left + 6;
          }
          if (s.left >= s.stop) {
            audio.sfx('egipto-tope');
            scene.tweens.add({ targets: s.image, scaleX: 0.97, duration: 70, yoyo: true });
          }
        }
      }
      for (const m of motes) {
        const u = (time - m.born) / MOTE_MS;
        m.image.setVisible(u >= 0 && u < 1);
        if (m.image.visible) m.image.setPosition(m.x - 26 * u, GROUND_TOP - 6 - 22 * u).setScale(0.6 + 0.7 * u).setAlpha(0.8 * (1 - u));
      }
    },
  };
});
