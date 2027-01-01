/**
 * Reto «La puerta de los signos» (`docs/MUNDO-5.md`, reto A): la puerta de un templo lleva uno o varios
 * signos grabados y, debajo, un nicho vacío. A la izquierda, un muro con la leyenda dice qué dibujo
 * corresponde a cada signo. Los bloques llevan dibujos: el que dice lo mismo vuela al nicho y la puerta sube.
 */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import { signDoors, type SignDoorChallenge } from '../../../learning/challenges/sign-door';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { FRONT_END, FRONT_LEFT, SIGN_DOOR } from './sign-door';

/** Alto del bloque sobre su centro: la cara clara queda un poco por encima. */
const FACE_Y = -3;
const STRIP_W = 116;

/** Leyenda: ancho, su centro respecto al de la muestra y la línea en la que acaban sus filas. */
const LEGEND_W = 184;
const LEGEND_DX = -36;
const LEGEND_BOTTOM = 506;
/** Alto de cada fila según cuántas hay. */
const rowHeight = (rows: number): number => (rows === 1 ? 104 : rows === 3 ? 82 : 66);

/** Nicho de la puerta: alto y separación del panel de los signos. */
const NICHE_H = 104;
const NICHE_GAP = 24;

const FLY_MS = 560;
const LOOK_MS = 700;
const GLOW_MS = 1100;
const RISE_MS = 900;

/** Un signo encendido en la puerta y su pareja en la leyenda. */
type Glow = Phaser.GameObjects.Image;

class SignDoorLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  /** La hoja: sube entera con sus signos, sus luces y lo que haya en el nicho. */
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly signs: Phaser.GameObjects.Image[] = [];
  private readonly doorGlows: Glow[] = [];
  private readonly legendGlows = new Map<Sign, Glow>();
  private readonly inBlock: Phaser.GameObjects.Image[][] = [];
  private readonly nicheY: number;
  /** Tira que está volando o en el nicho, y el bloque del que salió. */
  private trial: { block: number; strip: Phaser.GameObjects.Container } | undefined;
  /** Cambia al apagar las luces: las que faltaban por encender se descartan. */
  private lit = 0;

  constructor(private readonly at: WallStage, private readonly plan: SignDoorChallenge) {
    this.scene = at.scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.drawFront();
    this.drawLegend();
    this.leaf = this.scene.add.container(0, 0).setDepth(DEPTH - 1);
    this.nicheY = this.drawLeaf();
  }

  private get top(): number {
    return this.at.ground - this.at.height;
  }

  /** Centro de la puerta. */
  private get middle(): number {
    return this.at.x + this.at.width / 2;
  }

  /** Lado y separación de los dibujos de una tira. */
  private stripSize(): { side: number; step: number } {
    const n = this.plan.message.length;
    return n === 1 ? { side: 72, step: 0 } : n === 2 ? { side: 52, step: 51 } : { side: 40, step: 34 };
  }

  private drawFront(): void {
    const { scene, at } = this;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    back.fillStyle(art.LIMESTONE).fillRect(left, 0, w, at.ground);
    back.fillStyle(art.LIMESTONE_SHADE).fillRect(left, 0, 18, at.ground);
    back.fillStyle(art.LIMESTONE_LINE);
    for (let y = this.top + 48; y < at.ground; y += 62) back.fillRect(left + 18, y, w - 18, 3);
    // Al subir la hoja se ve la luz del otro lado: el paso está libre.
    back.fillStyle(art.DAYLIGHT).fillRect(at.x, this.top, at.width, at.height);
    bakePiece(scene, back, { x: left, y: 0, width: w, height: at.ground });

    // El dintel va por delante: la hoja sube por detrás de él.
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    front.fillStyle(art.LIMESTONE).fillRect(left, 0, w, this.top - 20);
    front.fillStyle(art.LIMESTONE_SHADE).fillRect(left, 0, 18, this.top - 20);
    front.fillStyle(art.LIMESTONE_LINE).fillRect(left + 18, 48, w - 18, 3);
    front.fillStyle(art.TEAL).fillRect(left, this.top - 62, w, 20);
    for (let x = left + 8, k = 0; x + 18 <= left + w; x += 34, k++) front.fillStyle(k % 2 ? art.OCHRE : art.GOLD).fillRect(x, this.top - 62, 18, 20);
    front.fillStyle(art.CORNICE).fillRect(left - 10, this.top - 86, w + 20, 24);
    front.fillStyle(art.WOOD).fillRect(at.x - 14, this.top - 24, at.width + 28, 28);
    front.fillStyle(art.CORNICE).fillRect(at.x - 14, this.top - 24, at.width + 28, 9);
    front.fillStyle(art.WOOD).fillRect(at.x - 14, this.top, 14, at.height).fillRect(at.x + at.width, this.top, 14, at.height);
    bakePiece(scene, front, { x: left - 10, y: 0, width: w + 20, height: at.ground });
  }

  private drawLegend(): void {
    const { scene, at, plan } = this;
    const x = at.sampleX + LEGEND_DX;
    const row = rowHeight(plan.legend.length);
    const h = row * plan.legend.length + 24;
    const top = LEGEND_BOTTOM - h;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(art.LIMESTONE_SHADE).fillRect(x - LEGEND_W / 2 + 16, LEGEND_BOTTOM - 20, LEGEND_W - 32, at.ground - LEGEND_BOTTOM + 20);
    g.fillStyle(art.LIMESTONE).fillRect(x - LEGEND_W / 2 + 30, LEGEND_BOTTOM - 20, LEGEND_W - 46, at.ground - LEGEND_BOTTOM + 20);
    g.fillStyle(art.LIMESTONE_SHADE).fillRect(x - LEGEND_W / 2, at.ground - 16, LEGEND_W, 16);
    art.paintSlab(g, x - LEGEND_W / 2, top, LEGEND_W, h);
    plan.legend.forEach((_, k) => {
      const y = top + 12 + row * (k + 0.5);
      if (k > 0) g.fillStyle(art.LIMESTONE_LINE, 0.55).fillRect(x - LEGEND_W / 2 + 20, y - row / 2 - 1, LEGEND_W - 40, 2);
      g.fillStyle(art.WOOD).fillRoundedRect(x - 14, y - 3, 18, 6, 3).fillTriangle(x, y - 11, x, y + 11, x + 14, y);
    });
    bakePiece(scene, g, { x: x - LEGEND_W / 2, y: top, width: LEGEND_W, height: at.ground - top });
    const side = Math.min(row - 4, 76);
    plan.legend.forEach((sign, k) => {
      const y = top + 12 + row * (k + 0.5);
      this.legendGlows.set(sign, art.drawGlow(scene, x - 52, y, side * 1.35).setDepth(DEPTH - 2).setVisible(false));
      art.signImage(scene, sign, 'sign', x - 52, y, side).setDepth(DEPTH - 2);
      art.signImage(scene, sign, 'thing', x + 52, y, side).setDepth(DEPTH - 2);
    });
  }

  /** Dibuja la hoja y devuelve la altura del centro del nicho. */
  private drawLeaf(): number {
    const { scene, at, plan, middle, top } = this;
    const n = plan.message.length;
    const side = n === 1 ? (plan.shown ? 84 : 112) : n === 2 ? 70 : 50;
    const step = n === 2 ? 68 : 47;
    const signH = Math.max(side, 76) + 22;
    const panelH = signH + (plan.shown ? 92 : 0);
    const panelTop = top + 26;
    const nicheTop = panelTop + panelH + NICHE_GAP;

    const g = scene.add.graphics();
    g.fillStyle(art.SAND).fillRect(at.x, top, at.width, at.height);
    g.fillStyle(art.LIMESTONE_LINE).fillRect(at.x, top, 10, at.height);
    g.fillStyle(art.SAND_LIGHT).fillRoundedRect(at.x + 14, panelTop, at.width - 22, panelH, 12);
    g.fillStyle(art.WOOD).fillRoundedRect(at.x + 14, nicheTop, at.width - 22, NICHE_H, 12);
    g.fillStyle(art.NICHE).fillRoundedRect(at.x + 18, nicheTop + 8, at.width - 30, NICHE_H - 12, 9);
    g.fillStyle(art.LIMESTONE_LINE);
    for (let y = nicheTop + NICHE_H + 26; y < at.ground - 12; y += 30) g.fillRoundedRect(at.x + 34, y, at.width - 62, 6, 3);
    this.leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: at.height }));

    const cx = middle + 3;
    const y = panelTop + signH / 2;
    plan.message.forEach((sign, k) => {
      const x = cx + (k - (n - 1) / 2) * step;
      const glow = art.drawGlow(scene, x, y, side * 1.35).setVisible(false);
      const image = art.signImage(scene, sign, 'sign', x, y, side);
      this.doorGlows.push(glow);
      this.signs.push(image);
      this.leaf.add([glow, image]);
    });
    if (plan.shown) this.leaf.add(art.signImage(scene, plan.message[0]!, 'thing', cx, y + signH / 2 + 38, 84));
    return nicheTop + NICHE_H / 2 - 4;
  }

  /** Los dibujos del bloque `i`, centrados en (0, 0). */
  private pictures(i: number): Phaser.GameObjects.Image[] {
    const { side, step } = this.stripSize();
    const strip = this.plan.options[i]!;
    return strip.map((sign, k) => art.signImage(this.scene, sign, 'thing', (k - (strip.length - 1) / 2) * step, FACE_Y, side));
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const pictures = this.pictures(i);
    this.inBlock[i] = pictures;
    return [art.drawBlock(this.scene, pictures.length > 1 ? STRIP_W : undefined), ...pictures];
  }

  /** Saca los dibujos del bloque `i` y los lleva al nicho. */
  private send(i: number, landed: () => void): void {
    this.takeBack();
    const block = this.at.block(i);
    for (const p of this.inBlock[i]!) p.setVisible(false);
    const strip = this.scene.add.container(block.x, block.y, this.pictures(i)).setDepth(DEPTH + 2);
    this.trial = { block: i, strip };
    this.scene.tweens.add({ targets: strip, x: this.middle + 3, y: this.nicheY - FACE_Y, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: landed });
  }

  /** Lo que estuviera fuera de su bloque vuelve a él en el acto. */
  private takeBack(): void {
    if (!this.trial) return;
    const { block, strip } = this.trial;
    this.scene.tweens.killTweensOf(strip);
    strip.destroy();
    for (const p of this.inBlock[block]!) p.setVisible(true);
    this.trial = undefined;
  }

  /** Primer fallo: los dibujos se posan bajo los signos, no se enciende nada y vuelven a su bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.darken();
    this.send(i, () => audio.sfx('bump'));
    const { strip } = this.trial!;
    const home = this.at.block(i);
    this.scene.tweens.add({ targets: strip, angle: { from: -5, to: 5 }, delay: FLY_MS, duration: 80, yoyo: true, repeat: 2, onComplete: () => strip.setAngle(0) });
    this.scene.tweens.add({ targets: strip, x: home.x, y: home.y, delay: FLY_MS + LOOK_MS, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: () => this.takeBack() });
    return FLY_MS * 2 + LOOK_MS;
  }

  /** Segundo fallo y demostración: cada signo de la puerta brilla a la vez que su pareja en la leyenda. */
  hint2(): number {
    this.darken();
    const id = this.lit;
    this.plan.message.forEach((sign, k) => {
      this.scene.time.delayedCall(k * GLOW_MS, () => {
        if (id !== this.lit) return;
        audio.sfx('egipto-arpa', { index: k });
        for (const glow of [this.doorGlows[k]!, this.legendGlows.get(sign)!]) {
          glow.setVisible(true).setAlpha(0);
          this.scene.tweens.add({ targets: glow, alpha: 1, duration: GLOW_MS / 4, yoyo: true, repeat: 1, onComplete: () => glow.setVisible(false) });
        }
      });
    });
    return this.plan.message.length * GLOW_MS;
  }

  private darken(): void {
    this.lit++;
    for (const glow of [...this.doorGlows, ...this.legendGlows.values()]) {
      this.scene.tweens.killTweensOf(glow);
      glow.setVisible(false);
    }
  }

  /** Acierto: los dibujos vuelan al nicho, los signos se encienden uno a uno y la puerta sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene } = this;
    this.darken();
    this.send(i, () => {
      // Ya en el nicho, suben con la hoja.
      this.leaf.add(this.trial!.strip);
      this.trial = undefined;
    });
    const noteMs = 170;
    this.signs.forEach((sign, k) => {
      scene.time.delayedCall(FLY_MS + 80 + k * noteMs, () => {
        audio.sfx('egipto-arpa', { index: k + 1 });
        this.doorGlows[k]!.setVisible(true).setAlpha(1);
        scene.tweens.add({ targets: sign, scale: sign.scale * 1.15, duration: noteMs, yoyo: true });
      });
    });
    const rise = FLY_MS + 500 + this.signs.length * noteMs;
    scene.time.delayedCall(rise, () => {
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaf, y: -this.at.height - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
    });
    return rise + RISE_MS * 0.7;
  }
}

export const signDoor: ChallengeMechanic = pared<SignDoorChallenge>({
  size: SIGN_DOOR,
  planner: (band, rng, grade) => signDoors(band, rng, grade),
  options: (plan) => plan.options.length,
  look: (stage, plan) => new SignDoorLook(stage, plan),
});
