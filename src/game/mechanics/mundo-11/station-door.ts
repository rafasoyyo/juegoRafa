/** La compuerta de la estación con su pantalla encima: la llevan los retos A y B. Al acertar se abre hacia arriba. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { WallStage } from '../../challenges/pieces/pared';
import { TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { ARROW_ROBOT } from './sizes';

/** Pared (px) a la izquierda de la puerta; a la derecha, lo que deja libre el reto. */
const LEFT = 84;
const RIGHT = (ARROW_ROBOT.after ?? 1) * TILE - 24;
/** Alto de la puerta y alturas de la pantalla sobre el suelo. */
const DOOR_H = 250;
export const SCREEN_H = 214;
const SCREEN_UP = 377;
const RISE_MS = 850;

export class StationDoor {
  /** Centro y ancho de la pantalla. */
  readonly cx: number;
  readonly cy: number;
  readonly width: number;
  private readonly leaf: Phaser.GameObjects.Image;
  private readonly red: Phaser.GameObjects.Image;
  private readonly green: Phaser.GameObjects.Image;

  constructor(private readonly at: WallStage) {
    const { scene, x, width, ground } = at;
    const left = x - LEFT;
    const w = LEFT + width + RIGHT;
    this.width = w - 20;
    this.cx = left + w / 2;
    this.cy = ground - SCREEN_UP;
    const top = ground - DOOR_H;

    const back = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintWall(back, left, top, w, DOOR_H);
    // Detrás de la puerta, el pasillo iluminado: al abrirse se ve que el paso está libre.
    back.fillStyle(art.METAL_DARK).fillRoundedRect(x - 14, top + 2, width + 28, DOOR_H - 2, { tl: 14, tr: 14, bl: 0, br: 0 });
    back.fillStyle(0xbfe6ff).fillRect(x, top + 18, width, DOOR_H - 18).fillStyle(0xeaf6ff).fillRect(x + width * 0.3, top + 18, width * 0.4, DOOR_H - 18);
    bakePiece(scene, back, { x: left, y: top, width: w, height: DOOR_H });

    const g = scene.add.graphics().setDepth(DEPTH - 1);
    g.fillStyle(art.PANEL).fillRect(x, top + 18, width, DOOR_H - 18).fillStyle(art.METAL).fillRect(x + width / 2 - 3, top + 18, 6, DOOR_H - 18);
    const stripe = ground - 92;
    g.fillStyle(art.ORANGE).fillRect(x, stripe, width, 32).fillStyle(art.SKY);
    for (let px = x + 4; px < x + width - 20; px += 32) g.fillPoints([{ x: px, y: stripe + 32 }, { x: px + 12, y: stripe }, { x: px + 24, y: stripe }, { x: px + 12, y: stripe + 32 }] as Phaser.Math.Vector2[], true);
    this.leaf = bakePiece(scene, g, { x, y: top + 18, width, height: DOOR_H - 18 });

    const front = scene.add.graphics().setDepth(DEPTH + 1);
    const wallTop = ground - ARROW_ROBOT.height!;
    art.paintWall(front, left, wallTop, w, top - wallTop + 18);
    art.paintScreen(front, this.cx - this.width / 2, this.cy - SCREEN_H / 2, this.width, SCREEN_H);
    front.fillStyle(art.METAL_DARK).fillRoundedRect(x + width / 2 - 26, top - 4, 52, 22, 11);
    bakePiece(scene, front, { x: left, y: wallTop, width: w, height: top - wallTop + 20 });
    const bulb = (color: number): Phaser.GameObjects.Image => art.glow(scene, x + width / 2, top + 7, 34, color).setDepth(DEPTH + 2);
    this.red = bulb(art.BAD);
    this.green = bulb(art.GREEN).setVisible(false);
  }

  /** La luz se pone verde y la compuerta sube con un zumbido. Devuelve lo que tarda en dejar pasar (ms). */
  open(): number {
    const { scene } = this.at;
    this.red.setVisible(false);
    this.green.setVisible(true);
    audio.sfx('gate');
    audio.sfx('universo-motor');
    // Se esconde detrás de la pared de encima.
    scene.tweens.add({ targets: this.leaf, y: this.leaf.y - DOOR_H + 16, duration: RISE_MS, ease: 'Sine.easeInOut' });
    return RISE_MS * 0.75;
  }
}
