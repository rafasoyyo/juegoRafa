/**
 * Reto «Saltos entre asteroides» (`docs/MUNDO-11.md`, reto D) sobre la pieza `piedras`: dos filas de asteroides y una
 * baliza con flechas que dice por cuál se va en cada columna. La baliza se repite a medio camino, porque allí la orilla
 * ya no se ve.
 */

import type Phaser from 'phaser';
import { asteroidFields, type AsteroidsChallenge } from '../../../learning/challenges/asteroids';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { ASTEROIDS } from './sizes';

const HIGH_H = 35;
const LOW_H = 58;
/** Altura del centro de la baliza sobre el suelo. */
const BEACON_UP = 392;
const SLOT = 66;
const FLASH_MS = 240;
const STAY_MS = 650;
const HINT_STAY_MS = 1400;
const HINT1_MS = 1600;

function drawVoid({ scene, x, width, ground }: StonesStage): void {
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(0x15163a).fillRect(x, ground, width, 102);
  // Otros asteroides, lejos, y alguna estrella.
  for (let k = 0, px = x + 30; px < x + width - 30; k++, px += 74) {
    g.fillStyle(0xffffff, 0.7).fillCircle(px + 20, ground + 18 + ((k * 37) % 70), 2);
    if (k % 2 === 0) g.fillStyle(0x3b3b72).fillEllipse(px, ground + 72 + ((k * 13) % 22), 62, 22);
  }
  for (const bx of [x - 14, x + width]) g.fillStyle(art.MOON_DARK).fillRect(bx, ground, 14, 102).fillStyle(art.DUST).fillRect(bx, ground, 14, 8);
  bakeGraphics(scene, g, { x: x - 14, y: ground, width: width + 28, height: 102 });
}

interface Beacon {
  arrows: Phaser.GameObjects.Image[];
  lit: Phaser.GameObjects.Image[];
  glows: Phaser.GameObjects.Image[];
  light: Phaser.GameObjects.Image;
}

/** Baliza: la luz arriba y la tira de flechas. `post`, el pie que llega al suelo; sin él, cuelga de un globo de luz. */
function drawBeacon({ scene, ground }: StonesStage, plan: AsteroidsChallenge, cx: number, post: boolean): Beacon {
  const n = plan.arrows.length;
  const w = n * SLOT + 26;
  const y = ground - BEACON_UP;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  if (post) g.fillStyle(art.METAL).fillRect(cx - 7, y + 40, 14, ground - y - 40).fillStyle(art.METAL_DARK).fillRect(cx, y + 40, 7, ground - y - 40).fillRoundedRect(cx - 28, ground - 12, 56, 14, 6);
  else g.fillStyle(art.METAL_DARK).fillTriangle(cx - 34, y + 42, cx + 34, y + 42, cx, y + 74);
  g.fillStyle(0x2f8f80).fillRoundedRect(cx - w / 2, y - 40, w, 84, 18).fillStyle(art.TEAL).fillRoundedRect(cx - w / 2, y - 44, w, 82, 18);
  g.fillStyle(art.NIGHT).fillRoundedRect(cx - w / 2 + 8, y - 36, w - 16, 66, 11);
  g.fillStyle(art.METAL).fillRect(cx - 5, y - 60, 10, 18);
  bakePiece(scene, g, { x: cx - w / 2 - 2, y: y - 62, width: w + 4, height: (post ? ground - y : 76) + 64 });
  const x = (i: number): number => cx + (i - (n - 1) / 2) * SLOT;
  return {
    light: art.glow(scene, cx, y - 66, 74, art.TEAL).setDepth(DEPTH - 2),
    glows: plan.arrows.map((_, i) => art.glow(scene, x(i), y - 3, 96).setDepth(DEPTH - 1).setAlpha(0)),
    arrows: plan.arrows.map((a, i) => art.heading(scene, a, 44, art.TEAL).setPosition(x(i), y - 3).setDepth(DEPTH - 1)),
    lit: plan.arrows.map((a, i) => art.heading(scene, a, 44, art.STAR).setPosition(x(i), y - 3).setDepth(DEPTH - 1).setVisible(false)),
  };
}

function look(stage: StonesStage, plan: AsteroidsChallenge): StonesLook {
  const { scene, x, width, sampleX } = stage;
  drawVoid(stage);
  const beacons = [drawBeacon(stage, plan, sampleX, true), drawBeacon(stage, plan, x + width / 2, false)];
  const small = plan.stones.every((s) => s.order === undefined);
  const glows: Phaser.GameObjects.Image[] = [];
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  const stepped = new Set<number>();
  return {
    stone(i, w) {
      const s = plan.stones[i]!;
      // A los pequeños, los buenos les van del color de la baliza.
      const [light, dark] = small && s.good ? [0x8fead8, 0x3fa392] : s.high ? [0xb5afd0, 0x77719c] : [0x9a93b4, 0x6a6490];
      const h = s.high ? HIGH_H : LOW_H;
      const rock = bakeShared(scene, `universo-roca-${Math.round(w)}-${h}-${light}`, { x: -w / 2 - 1, y: -1, width: w + 2, height: h + 3 }, (g) => art.paintRock(g, w, h, light, dark));
      const halo = art.glow(scene, 0, h / 2, Math.min(190, w)).setAlpha(0);
      halo.displayHeight = h * 2.4;
      glows[i] = halo;
      return [halo, rock];
    },
    sinkSfx: 'universo-flota',
    light(i) {
      flash(glows[i]!, STAY_MS);
    },
    onStep(i) {
      if (stepped.has(i)) return;
      stepped.add(i);
      const { col } = plan.stones[i]!;
      audio.sfx('universo-paso', { index: col * 2 });
      for (const b of beacons) {
        b.arrows[col]!.setVisible(false);
        b.lit[col]!.setVisible(true);
        flash(b.glows[col]!, 200);
      }
    },
    hint1(next) {
      audio.sfx('universo-bateria');
      const cols = next === undefined ? plan.arrows.map((_, i) => i) : [plan.stones[next]!.col];
      for (const b of beacons) {
        for (const c of cols) {
          flash(b.glows[c]!, HINT_STAY_MS);
          const a = b.arrows[c]!;
          scene.tweens.killTweensOf(a);
          // La encendida no cambia nunca de tamaño: es su misma flecha.
          const size = b.lit[c]!.scaleX;
          a.setScale(size);
          scene.tweens.add({ targets: a, scale: size * 1.3, duration: 190, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
        }
      }
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('scale');
      for (const b of beacons) {
        scene.tweens.add({ targets: b.light, scale: b.light.scaleX * 2.4, alpha: 0.6, duration: 260, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
        for (const g of b.glows) flash(g, 700);
      }
    },
  };
}

export const asteroidsMechanic: ChallengeMechanic = piedras<AsteroidsChallenge>({
  size: ASTEROIDS,
  planner: (band, rng, grade) => {
    const next = asteroidFields(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.stones,
  look,
});
