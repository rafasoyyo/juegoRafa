/** Piezas de las pruebas de la bandera del robot: el panel del modelo y lo que se anima. */

import type Phaser from 'phaser';
import type { Question } from '../../../learning/quiz/types';
import { bakeShared } from '../../ui/bake';
import { paintPanel } from './art';

export type Part = Phaser.GameObjects.GameObject;
export type Box = Phaser.GameObjects.Container;
export type Img = Phaser.GameObjects.Image;
export type S = Phaser.Scene;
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

/** El modelo lleva detrás un panel; las respuestas, no: ya tienen su botón. */
const isPrompt = (h: number): boolean => h > 200;
const PROMPT_W = 1.7;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su panel si es el modelo. */
export function fit(scene: S, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2, act?: Act): Box {
  const panel = isPrompt(h);
  const pad = panel ? 24 : 0;
  const k = Math.min(max, ((panel ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  const out = scene.add.container(0, 0);
  if (panel) {
    const sw = Math.max(200, nw * k + pad * 2);
    const sh = Math.max(150, nh * k + pad * 2);
    out.add(bakeShared(scene, `ia-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2 - 8, y: -sh / 2 - 8, width: sw + 16, height: sh + 22 }, (g) => paintPanel(g, -sw / 2, -sh / 2, sw, sh)));
  }
  out.add(inner).setData('k', k);
  if (act) out.setData('act', act);
  return out;
}

/** Pulso suave que no para. */
export const pulse = (scene: S, targets: object | object[], props: object, duration = 620): Phaser.Tweens.Tween => scene.tweens.add({ targets, ...props, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
