/** Piezas de las pruebas de la bandera del universo: la pantalla del modelo, los huecos y lo que se anima. */

import type Phaser from 'phaser';
import type { Question } from '../../../learning/quiz/types';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { digits } from '../../ui/round-button';
import * as art from './art';

export type Part = Phaser.GameObjects.GameObject;
export type Box = Phaser.GameObjects.Container;
export type Img = Phaser.GameObjects.Image;
export type S = Phaser.Scene;
/** Lo que se coloca y se mueve: una imagen o un grupo. */
export type Thing = Img | Box;
export interface At {
  x: number;
  y: number;
}

/** Lo que la vista presta a un dibujo para animarse: todo se puede cortar. Coordenadas del dibujo. */
export interface Play {
  question: Question;
  tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void>;
  sleep(ms: number): Promise<void>;
  glow(x: number, y: number, r: number, holdMs?: number): void;
  /** Ilumina el botón de una respuesta. */
  option(id: number, holdMs?: number): void;
}

/** Lo que sabe hacer un modelo, además de verse. */
export interface Act {
  /** Dónde se toca cada respuesta que va dentro del dibujo, por su id. */
  slots?: readonly (At & { w: number; h: number })[];
  /** Huecos de la fila, en el orden en que se llenan, con el lado de su dibujo. */
  frames?: readonly (At & { w: number; h: number })[];
  /** Movimiento suave de espera. */
  idle?(): Phaser.Tweens.Tween[];
  /** La pista del segundo fallo. Al acabar, la vista vuelve a dibujar el modelo. */
  hint?(p: Play): Promise<void>;
  /** La respuesta `id` es la buena: se ve por qué. */
  correct?(p: Play, id: number): Promise<void>;
}
export const actOf = (c: Box): Act | undefined => c.getData('act') as Act | undefined;
export const scaleOf = (c: Box): number => (c.getData('k') as number | undefined) ?? 1;

/** El modelo va en una pantalla oscura; las respuestas, no: ya tienen su botón claro. */
const isPrompt = (h: number): boolean => h > 200;
const PROMPT_W = 1.7;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su panel si es el modelo. */
export function fit(scene: S, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2, act?: Act): Box {
  const panel = isPrompt(h);
  const pad = panel ? 26 : 0;
  const k = Math.min(max, ((panel ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  const out = scene.add.container(0, 0);
  if (panel) {
    const sw = Math.max(200, nw * k + pad * 2);
    const sh = Math.max(150, nh * k + pad * 2);
    out.add(bakeShared(scene, `universo-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (g) => art.paintScreen(g, -sw / 2, -sh / 2, sw, sh)));
  }
  out.add(inner).setData('k', k);
  if (act) out.setData('act', act);
  return out;
}

/** Casilla por llenar, de `w` × `h` px, con «?» si `ask`. */
export const hole = (scene: S, x: number, y: number, w: number, h: number, ask = true): Part[] => [
  bakeShared(scene, `universo-hueco-${w}-${h}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(0xfff3ee).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 14);
    g.lineStyle(5, COLORS.coral).strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 14);
  }).setPosition(x, y),
  ...(ask ? [digits(scene, x, y, '?', h * 0.56, '#FF6B5E')] : []),
];

/** Flecha fina entre dos dibujos de una fila. */
export const next = (scene: S, x: number, y: number, s = 1, color: number = art.PAPER): Img =>
  bakeShared(scene, `universo-sigue-${color}`, { x: -34, y: -24, width: 68, height: 48 }, (g) => g.fillStyle(color).fillRoundedRect(-32, -7, 44, 14, 7).fillTriangle(4, -21, 33, 0, 4, 21))
    .setPosition(x, y)
    .setScale(s);

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Pulso suave que no para. */
export const pulse = (scene: S, targets: object | object[], props: object, duration = 620): Phaser.Tweens.Tween => scene.tweens.add({ targets, ...props, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
