/**
 * Reto «La máquina voladora» (`docs/MUNDO-9.md`, reto C): un plano en un atril y máquinas a escala en los bloques. La
 * que es la del plano crece, abre las alas y cruza el canal con Rufo encima.
 */

import type Phaser from 'phaser';
import { flyingMachines, type FlyingMachineChallenge, type Machine } from '../../../learning/challenges/flying-machine';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FLYING_MACHINE } from './sizes';

/** Atril: borde izquierdo respecto a la muestra, ancho, alto y centro sobre el suelo. */
const BOARD_LEFT = -196;
const BOARD_W = 236;
const BOARD_H = 196;
const BOARD_UP = 345;
/** Ancho del dibujo del plano, de la máquina en el bloque y de la que se pone a su lado. */
const PLAN_W = 190;
const BLOCK_W = 100;
const TRIAL_W = 132;

/** Alas, sobre la cubierta: alto del palo de la de abajo y de la de arriba. */
const WING_Y = [-168, -232] as const;

const FLY_MS = 560;
const LOOK_MS = 1050;
const VIEW_MS = 820;
const GROW_MS = 620;

/** Nombre de la casilla de `m` de lado (`s`), en tinta (`p`), en silueta (`n`), en diagonal (`o`), desde arriba (`t`) o de frente (`f`). */
function machineCell(m: Machine, view: 's' | 'p' | 'n' | 'o' | 't' | 'f'): string {
  return view === 't' ? `t-${m.tail}` : view === 'f' ? `f-${m.wings}` : `${view}-${m.wings}-${m.tail}-${m.wheels ? 1 : 0}`;
}

const PLAN_VIEW = { silueta: 'n', lado: 'p', arriba: 't' } as const;

class MachineLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly cx: number;
  private readonly cy: number;
  private readonly sheet: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Container;
  private readonly wings: Phaser.GameObjects.Container;
  private screw!: Phaser.GameObjects.Image;
  private tail!: Phaser.GameObjects.Image;
  private shade!: Phaser.GameObjects.Image;

  constructor(private readonly at: RideStage, private readonly plan: FlyingMachineChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.cx = at.sampleX + BOARD_LEFT + BOARD_W / 2;
    this.cy = at.ground - BOARD_UP;
    this.drawCanal();
    this.drawBoard();
    this.sheet = art.cell(scene, this.planCell, PLAN_W, this.cx, this.cy).setDepth(DEPTH - 2);
    this.body = scene.add.container(0, 0);
    this.wings = scene.add.container(0, 0);
    at.vehicle.add(this.body);
    this.drawMachine();
  }

  private get planCell(): string {
    return machineCell(this.plan.model, PLAN_VIEW[this.plan.plan]);
  }

  private drawCanal(): void {
    const { scene, x, width, ground } = this.at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintCanal(g, x, width, ground, 44);
    for (const px of [x - 10, x + width - 10]) {
      art.paintMasonry(g, px, ground, 20, 102);
      g.fillStyle(art.STONE_LIGHT).fillRect(px - 4, ground, 28, 9);
    }
    bakePiece(scene, g, { x: x - 14, y: ground, width: width + 28, height: 102 });
  }

  private drawBoard(): void {
    const { scene, at, cx, cy } = this;
    const [left, top] = [cx - BOARD_W / 2, cy - BOARD_H / 2];
    const g = scene.add.graphics().setDepth(DEPTH - 3);
    art.paintLegs(g, left, top + BOARD_H - 10, BOARD_W, at.ground);
    art.paintPanel(g, left, top, BOARD_W, BOARD_H);
    // Cuadrícula de plano, muy clara.
    g.fillStyle(art.PAPER_SHADE, 0.6);
    for (let x = left + 34; x < left + BOARD_W - 14; x += 22) g.fillRect(x, top + 12, 1.5, BOARD_H - 24);
    for (let y = top + 34; y < top + BOARD_H - 14; y += 22) g.fillRect(left + 12, y, BOARD_W - 24, 1.5);
    bakePiece(scene, g, { x: left - 24, y: top, width: BOARD_W + 48, height: at.ground - top });
  }

  /** La máquina grande. Mientras espera solo se ve la barca: las alas y la cola salen al acertar. */
  private drawMachine(): void {
    const { scene, at, plan } = this;
    const { wings, tail, wheels } = plan.model;
    const w = at.deckWidth;
    const shade = scene.add.graphics();
    shade.fillStyle(art.WATER_DARK, 0.55).fillEllipse(0, 0, w * 0.9, 12);
    this.shade = bakePiece(scene, shade, { x: -w / 2, y: -7, width: w, height: 14 }).setPosition(0, 74);

    const under = scene.add.graphics();
    under.fillStyle(art.WOOD_DARK);
    for (const s of [-1, 1]) under.fillRect(s * w * 0.24 - 4, 22, 8, 26);
    if (wheels) for (const s of [-1, 1]) under.fillStyle(art.WOOD_DEEP).fillCircle(s * w * 0.24, 50, 15).fillStyle(art.WOOD_LIGHT).fillCircle(s * w * 0.24, 50, 9).fillStyle(art.WOOD_DEEP).fillCircle(s * w * 0.24, 50, 3);
    else under.fillRoundedRect(-w * 0.36, 46, w * 0.72, 8, 4);
    const hull = scene.add.graphics();
    hull.fillStyle(art.WOOD_DARK).fillPoints([[-w / 2, 0], [w / 2, 0], [w / 2 + 20, -12], [w / 2 - 14, 22], [w / 2 - 50, 32], [-w / 2 + 34, 32], [-w / 2 + 6, 20]].map(([x, y]) => ({ x, y })) as Phaser.Math.Vector2[], true);
    hull.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, 0, w, 8, 3);
    hull.fillStyle(art.WOOD).fillRect(-w / 2 + 6, 8, w - 14, 9);
    for (let x = -w / 2 + 30; x < w / 2 - 20; x += 34) hull.fillStyle(art.BRASS).fillCircle(x, 13, 2.5);
    const back = scene.add.graphics();
    back.fillStyle(art.WOOD_DARK);
    const top = WING_Y[wings - 1]!;
    for (const s of [-1, 1]) back.fillRect(s * w * 0.3 - 3, top, 6, -top);
    const parts: Phaser.GameObjects.GameObject[] = [
      this.shade,
      bakePiece(scene, under, { x: -w / 2, y: 20, width: w, height: 48 }),
      bakePiece(scene, back, { x: -w / 2, y: top, width: w, height: -top }),
    ];

    const tailArt = scene.add.graphics();
    tailArt.fillStyle(art.CLOTH_DARK);
    const pt = (list: readonly (readonly [number, number])[]): Phaser.Math.Vector2[] => list.map(([x, y]) => ({ x, y })) as Phaser.Math.Vector2[];
    // En punta, redonda o partida, como en el plano.
    if (tail === 't') tailArt.fillPoints(pt([[0, 0], [-74, -70], [-74, 14]]), true).fillStyle(art.CLOTH).fillPoints(pt([[0, 0], [-74, -70], [-74, -24]]), true);
    else if (tail === 'r') tailArt.fillEllipse(-42, -26, 68, 76).fillStyle(art.CLOTH).fillEllipse(-42, -34, 62, 58);
    else tailArt.fillPoints(pt([[0, 0], [-66, -74], [-44, -18], [-80, 10]]), true).fillStyle(art.CLOTH).fillPoints(pt([[0, 0], [-66, -74], [-44, -18]]), true);
    this.tail = bakePiece(scene, tailArt, { x: -84, y: -80, width: 90, height: 96 }).setPosition(-w / 2 + 18, 8).setScale(0.1);

    for (let i = 0; i < wings; i++) this.wings.add(this.sail(w, WING_Y[i]!));
    this.wings.setScale(0.12, 1);
    const screw = scene.add.graphics();
    screw.fillStyle(art.CLOTH).fillEllipse(0, -26, 13, 46).fillStyle(art.CLOTH_DARK).fillEllipse(0, 26, 13, 46).fillStyle(art.BRASS_DARK).fillCircle(0, 0, 8);
    this.screw = bakePiece(scene, screw, { x: -10, y: -52, width: 20, height: 104 }).setPosition(w / 2 + 22, -12);
    this.body.add([...parts, this.tail, bakePiece(scene, hull, { x: -w / 2, y: -14, width: w + 24, height: 48 }), this.wings, this.screw]);
  }

  /** Un ala de tela con sus varillas. */
  private sail(w: number, y: number): Phaser.GameObjects.Image {
    const g = this.scene.add.graphics();
    const half = w * 0.56;
    const curve = (lift: number): Phaser.Math.Vector2[] => Array.from({ length: 13 }, (_, k) => ({ x: -half + (k * half) / 6, y: -lift * (1 - ((k - 6) / 6) ** 2) })) as Phaser.Math.Vector2[];
    g.fillStyle(art.CLOTH_DARK).fillPoints([...curve(34), { x: half, y: 8 } as Phaser.Math.Vector2, ...curve(10).reverse()], true);
    g.fillStyle(art.CLOTH).fillPoints([...curve(34), ...curve(20).reverse()], true);
    g.lineStyle(3, art.WOOD_DARK).strokePoints(curve(34));
    for (const t of [-0.5, 0, 0.5]) g.lineBetween(t * half * 2 * 0.8, -34 * (1 - (t * 1.6) ** 2), t * half * 2 * 0.8, -8 * (1 - (t * 1.6) ** 2));
    return bakePiece(this.scene, g, { x: -half - 3, y: -38, width: 2 * half + 6, height: 50 }).setPosition(0, y);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { scene, plan } = this;
    return [art.drawBlock(scene, art.WIDE), this.trial.hold(i, [art.cell(scene, machineCell(plan.options[i]!, plan.plan === 'silueta' ? 's' : 'o'), BLOCK_W, 0, art.FACE_Y)])];
  }

  private lay(i: number): Landing {
    const image = art.cell(this.scene, machineCell(this.plan.options[i]!, this.plan.plan === 'silueta' ? 's' : 'o'), TRIAL_W).setDepth(DEPTH + 2);
    return { image, x: this.cx, y: this.cy + BOARD_H / 2 + 56 };
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf(this.sheet);
    art.swapCell(this.sheet, this.planCell);
    this.sheet.setScale(PLAN_W / this.sheet.width).setPosition(this.cx, this.cy);
  }

  /** Lo distinto entre la máquina `m` y la del plano, en partes de la casilla desde su centro. */
  private wrongSpots(m: Machine): (readonly [number, number])[] {
    const { model, plan } = this.plan;
    const spots: (readonly [number, number])[] = [];
    if (m.tail !== model.tail) spots.push([0.34, -0.02]);
    if (plan === 'arriba') return spots;
    if (m.wings !== model.wings) spots.push([-0.08, -0.2]);
    if (m.wheels !== model.wheels) spots.push([-0.1, 0.18]);
    return spots;
  }

  /** Primer fallo: la máquina se pone junto al plano, la parte distinta se ilumina y vuelve. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const piece = this.lay(i);
    const landed = this.trial.send(i, [piece], FLY_MS);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      for (const [dx, dy] of this.wrongSpots(this.plan.options[i]!)) {
        const rings = [art.drawRing(this.scene, piece.x + dx * TRIAL_W, piece.y + dy * TRIAL_W, 48)];
        // En el plano, la misma parte; desde arriba la cola cae en el centro.
        rings.push(art.drawRing(this.scene, this.cx + dx * PLAN_W, this.cy + (this.plan.plan === 'arriba' ? 0 : dy * PLAN_W), 66));
        for (const r of rings) this.scene.tweens.add({ targets: r.setDepth(DEPTH + 3), alpha: 0.25, duration: LOOK_MS / 4, yoyo: true, repeat: 1, onComplete: () => r.destroy() });
      }
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: la máquina del plano gira y se ve de frente, de lado y desde arriba. */
  hint2(): number {
    this.quiet();
    const { scene, sheet, plan } = this;
    const last = machineCell(plan.model, plan.plan === 'silueta' ? 's' : 'o');
    const views = [machineCell(plan.model, 'f'), machineCell(plan.model, 'p'), machineCell(plan.model, 't'), last];
    const scale = PLAN_W / sheet.width;
    views.forEach((view, n) => {
      this.trial.later(n * VIEW_MS, () => {
        audio.sfx('renacimiento-campana', { index: n * 2 });
        scene.tweens.add({
          targets: sheet,
          scaleX: scale * 0.06,
          duration: 160,
          ease: 'Sine.easeIn',
          onComplete: () => {
            art.swapCell(sheet, view);
            scene.tweens.add({ targets: sheet, scaleX: scale, duration: 160, ease: 'Sine.easeOut' });
          },
        });
      });
    });
    const end = views.length * VIEW_MS;
    this.trial.later(end + 700, () => this.quiet());
    return end + 300;
  }

  /** Acierto: la máquina baja a la barca, crece y abre las alas. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const piece = this.lay(i);
    piece.x = at.vehicle.x;
    piece.y = at.ground - 90;
    const landed = this.trial.send(i, [piece], FLY_MS);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      this.trial.settle([piece]);
      audio.sfx('renacimiento-lona');
      scene.tweens.add({ targets: piece.image, scale: piece.image.scale * 2.4, alpha: 0, duration: GROW_MS * 0.7, onComplete: () => piece.image.destroy() });
      scene.tweens.add({ targets: this.wings, scaleX: 1, duration: GROW_MS, ease: 'Back.easeOut' });
      scene.tweens.add({ targets: this.tail, scale: 1, duration: GROW_MS, ease: 'Back.easeOut' });
    });
    scene.time.delayedCall(landed + GROW_MS, () => audio.sfx('renacimiento-helice'));
    return landed + GROW_MS + 200;
  }

  onRide(progress: number): void {
    // La hélice se ve de canto: al girar, se estrecha y se alarga.
    this.screw.scaleY = Math.cos(progress * 150);
    this.wings.y = Math.sin(progress * Math.PI * 10) * 4;
    this.shade.scaleX = 1 - 0.25 * Math.sin(progress * Math.PI);
  }

  onArrive(): void {
    this.screw.scaleY = 1;
    this.wings.y = 0;
  }
}

export const flyingMachineMechanic: ChallengeMechanic = transporte<FlyingMachineChallenge>({
  size: FLYING_MACHINE,
  speed: 190,
  planner: (band, rng, grade) => {
    const next = flyingMachines(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new MachineLook(stage, plan),
});
