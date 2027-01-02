/** Piezas de las pruebas de la bandera de los inventos: el panel del modelo, las cosas de sus historias y lo que se anima. */

import type Phaser from 'phaser';
import type { Question } from '../../../learning/quiz/types';
import type { Obj } from '../../../learning/quiz/worlds/mundo-10/kinds';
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
  const pad = panel ? 26 : 0;
  const k = Math.min(max, ((panel ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  const out = scene.add.container(0, 0);
  if (panel) {
    const sw = Math.max(200, nw * k + pad * 2);
    const sh = Math.max(150, nh * k + pad * 2);
    out.add(bakeShared(scene, `inventos-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (g) => art.paintPanel(g, -sw / 2, -sh / 2, sw, sh)));
  }
  out.add(inner).setData('k', k);
  if (act) out.setData('act', act);
  return out;
}

const viajero = (scene: S): Img =>
  bakeShared(scene, 'inventos-viajero', { x: -30, y: -46, width: 60, height: 92 }, (g) => {
    g.fillStyle(0xc98f68).fillCircle(0, -28, 15).fillStyle(art.IRON_DARK).fillRoundedRect(-17, -45, 34, 10, 4).fillRect(-11, -46, 22, 8);
    g.fillStyle(art.LONG_HAND).fillRoundedRect(-24, -10, 48, 54, { tl: 20, tr: 20, bl: 6, br: 6 });
    g.fillStyle(art.BRASS).fillCircle(0, 4, 4).fillCircle(0, 20, 4);
  });

/** Una cosa que cabe en `w` × `h`, centrada en (x, y). */
export function objAt(scene: S, id: Obj, x: number, y: number, w: number, h: number): Thing {
  const fitIn = (img: Img, nw: number, nh: number): Img => img.setScale(img.scaleX * Math.min(w / nw, h / nh));
  const s = Math.min(w, h);
  const draw = (): Thing => {
    switch (id) {
      case 'encendida':
      case 'apagada': {
        const on = id === 'encendida';
        const lamp = art.bulb(scene, s * 0.96, on).setY(-s * 0.04);
        return on ? scene.add.container(0, 0, [art.drawGlow(scene, 0, -s * 0.08, s * 1.15).setAlpha(0.75), lamp]) : lamp;
      }
      case 'noria': {
        const img = scene.add.image(0, 0, 'inventos-molino');
        return fitIn(img, img.width, img.height);
      }
      case 'engranaje':
        return fitIn(art.gear(scene, 14, 6, art.COPPER), 96, 96);
      case 'tren': {
        const img = scene.add.image(0, 0, 'inventos-trencito-verde');
        return fitIn(img, img.width, img.height);
      }
      case 'viajero':
        return fitIn(viajero(scene), 60, 92);
      case 'cable-roto':
        return fitIn(art.wire(scene, { a: 'l', b: 'r', flaw: 'roto' }, 90, 22), 110, 60);
      default: {
        const img = scene.add.image(0, 0, `inventos-obj-${id}`);
        return fitIn(img, img.width, img.height);
      }
    }
  };
  return draw().setPosition(x, y);
}

/** Casilla por llenar, de `w` × `h` px, con «?» si `ask`. */
export const hole = (scene: S, x: number, y: number, w: number, h: number, ask = true): Part[] => [
  bakeShared(scene, `inventos-hueco-${w}-${h}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(0xfff3ee).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 14);
    g.lineStyle(5, COLORS.coral).strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 14);
  }).setPosition(x, y),
  ...(ask ? [digits(scene, x, y, '?', h * 0.56, '#FF6B5E')] : []),
];

export const arrow = (scene: S, x: number, y: number, s = 1, color: number = art.BRASS): Img =>
  bakeShared(scene, `inventos-flecha-${color}`, { x: -34, y: -24, width: 68, height: 48 }, (g) => g.fillStyle(color).fillRoundedRect(-32, -8, 42, 16, 7).fillTriangle(2, -23, 33, 0, 2, 23))
    .setPosition(x, y)
    .setScale(s);

/** Suelo de `w` px, con su cara de arriba en `y`. */
export const floor = (scene: S, w: number, y: number, color: number = art.STEEL_DARK): Img => bakeShared(scene, `inventos-suelo-${w}-${color}`, { x: -w / 2, y: 0, width: w, height: 12 }, (g) => g.fillStyle(color).fillRoundedRect(-w / 2, 0, w, 11, 5)).setPosition(0, y);

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Pulso suave que no para. */
export const pulse = (scene: S, targets: object | object[], props: object, duration = 620): Phaser.Tweens.Tween => scene.tweens.add({ targets, ...props, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
