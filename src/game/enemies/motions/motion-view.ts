/**
 * Vista de un enemigo del catálogo: pone el movimiento, las cajas de choque, la sombra de los que vuelan o
 * caen y el sonido del aviso. El mundo solo dibuja.
 */

import type Phaser from 'phaser';
import type { SfxName } from '../../audio/sfx';
import type { EnemySpawn } from '../enemy-layout';
import type { Rect } from '../enemy-motion';
import type { EnemyView } from '../enemy-views';
import { warn } from '../warn';
import { boxOf, emptyState, type Motion, type MotionState, type Placement } from './motions';

/** Por debajo del zorro (10) y sus piernas (9), por encima de la bandera (5). */
const ENEMY_DEPTH = 8;

/** Dibujo de un enemigo. Se crea una vez y se mueve en cada fotograma: nada de crear objetos en `draw`. */
export interface MotionArt {
  /** Coloca la parte `part`: `s.x` es su centro y `baseY`, la línea de su base. */
  draw(s: Readonly<MotionState>, part: number, baseY: number, timeMs: number): void;
  /** Gesto breve al chocar con el zorro. */
  gesture(): void;
}

export interface MotionLook {
  /** Dibuja con esta profundidad. */
  art(scene: Phaser.Scene, spawn: Placement, groundY: number, depth: number): MotionArt;
  /** Sombra en el suelo, que crece al avisar y al bajar. Obligada en `cae`, `picado`, `gira` y `filaEnOndas`. */
  shadow?: boolean;
  /** Suena al empezar el aviso, solo si se ve en pantalla. */
  warnSfx?: SfxName;
}

/** Entrada de `views.ts` de un enemigo del catálogo. */
export function motionView<S extends Placement & { kind: string }>(motion: Motion, look: MotionLook): (scene: Phaser.Scene, spawn: S, groundY: number) => EnemyView {
  return (scene, spawn, groundY) => {
    const art = look.art(scene, spawn, groundY, ENEMY_DEPTH);
    const boxes: Rect[] = [];
    const states: MotionState[] = [];
    const shadows: Phaser.GameObjects.Ellipse[] = [];
    for (let i = 0; i < spawn.of; i++) {
      boxes.push({ x: 0, y: 0, w: 0, h: 0 });
      states.push(emptyState());
      if (look.shadow) shadows.push(scene.add.ellipse(0, groundY + 4, motion.box.w * 1.1, 14, 0x000000).setDepth(ENEMY_DEPTH - 1));
    }
    let warned = false;
    return {
      spawn: spawn as unknown as EnemySpawn,
      update(timeMs) {
        for (let i = 0; i < states.length; i++) {
          const s = states[i]!;
          motion.state(timeMs, spawn, i, s);
          boxOf(motion, s, groundY, boxes[i]!);
          art.draw(s, i, groundY - s.up, timeMs);
          // Lejos, pequeña y clara; al avisar crece y al bajar se oscurece.
          const near = s.pose === 'warn' ? 0.3 + 0.7 * s.progress : 1 - Math.min(1, Math.max(0, s.up) / 300) * 0.7;
          shadows[i]?.setPosition(s.x, groundY + 4).setScale(near, near).setAlpha(0.12 + 0.23 * near);
        }
        const warning = states[0]!.pose === 'warn';
        if (warning && !warned && look.warnSfx) warn(scene, spawn.x, look.warnSfx, 0);
        warned = warning;
      },
      orbit(timeMs, x, y, pull) {
        for (let i = 0; i < states.length; i++) {
          const s = states[i]!;
          motion.state(timeMs, spawn, i, s);
          // En una fila, cada uno un poco más allá.
          const side = (i - (states.length - 1) / 2) * motion.box.w;
          s.x += (x + side - s.x) * pull;
          s.up = Math.max(0, s.up) + (groundY - y - motion.box.h / 2 - Math.max(0, s.up)) * pull;
          // Con esta postura se ven todos, también los que se esconden.
          s.pose = 'strike';
          s.progress = 0.5;
          boxOf(motion, s, groundY, boxes[i]!);
          art.draw(s, i, groundY - s.up, timeMs);
          shadows[i]?.setAlpha(0);
        }
        warned = false;
      },
      boxes: () => boxes,
      gesture: () => art.gesture(),
    };
  };
}
