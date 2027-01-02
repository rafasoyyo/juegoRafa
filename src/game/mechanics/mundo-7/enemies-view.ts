/**
 * Dibujo de los enemigos de los árabes (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan los
 * pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { BRAZIER, FALCON, JERBOA, LOCUST, SCORPION, WATER_PEACOCK } from './enemies';

const TAU = Math.PI * 2;

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  scene.tweens.killTweensOf(target);
  target.scaleY = 1;
  scene.tweens.add({ targets: target, scaleY: 1.1, duration: 100, yoyo: true });
}

/** Imagen de `w` px de ancho con el punto (`ox`, `oy`), en fracciones, en el (0, 0). */
function piece(scene: Phaser.Scene, key: string, w: number, ox: number, oy: number): Phaser.GameObjects.Image {
  const img = scene.add.image(0, 0, key).setOrigin(ox, oy);
  return img.setScale(w / img.width);
}

const jerboaLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = piece(scene, 'arabes-jerbo', 124, 0.54, 0.95);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // Anda a saltitos; parado se yergue y mira a un lado y a otro.
        const stopped = s.pose === 'stop';
        const hop = stopped ? 0 : Math.abs(Math.sin((timeMs / 1000) * 1.7 * TAU));
        const look = stopped ? Math.min(1, s.progress * 7, (1 - s.progress) * 7) : 0;
        all.setPosition(s.x, baseY + 2 - hop * 9);
        body.setAngle(s.facing * (stopped ? -13 * look + Math.sin(timeMs / 170) * 3 * look : (hop - 0.5) * 8));
        body.setFlipX(s.facing < 0).setOrigin(s.facing < 0 ? 0.46 : 0.54, 0.95);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const locustLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    // Las alas giran sobre el hombro del dibujo.
    const shoulder = { x: 0.43, y: 0.52 };
    const wings = piece(scene, 'arabes-langosta-alas', 128, shoulder.x, shoulder.y);
    const body = piece(scene, 'arabes-langosta', 128, shoulder.x, shoulder.y);
    const all = scene.add.container(0, 0, [wings, body]).setDepth(depth);
    const tall = wings.scaleY;
    return {
      draw(s, _part, baseY, timeMs) {
        wings.scaleY = tall * (0.45 + 0.55 * Math.sin((timeMs / 1000) * 9 * TAU));
        all.setPosition(s.x, baseY - LOCUST.box.h / 2 - 4);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const scorpionLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = piece(scene, 'arabes-escorpion', 136, 0.5, 0.96);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const step = Math.sin((timeMs / 1000) * 2.6 * TAU);
        all.setPosition(s.x, baseY + 3 - Math.abs(step) * 1.5);
        // La cola es lo más alto del dibujo: al estirarlo un poco parece que la agita.
        all.setScale(s.facing, 1 + 0.03 * Math.sin(timeMs / 260));
        body.setAngle(step * 0.9);
      },
      gesture: () => pop(scene, all),
    };
  },
};

/** Alto del brasero y de la boca de las brasas, en px. */
const BRAZIER_H = 104;
const COALS = 66;
const SPARKS = 7;

const brazierLook: MotionLook = {
  warnSfx: 'arabes-brasas',
  art(scene, _spawn, groundY, depth) {
    const pan = piece(scene, 'arabes-brasero', BRAZIER_H * (124 / 156), 0.5, 0.985).setDepth(depth);
    const hot = piece(scene, 'arabes-ascuas', BRAZIER_H * (124 / 156), 0.5, 0.985).setDepth(depth).setAlpha(0);
    const sparks = Array.from({ length: SPARKS }, (_, k) => scene.add.image(0, 0, 'sparkle').setTint(k % 2 ? 0xffd27a : 0xff7a2a).setDepth(depth).setVisible(false));
    let jolt = 0;
    return {
      draw(s, _part, _baseY, timeMs) {
        const shake = s.pose === 'warn' ? Math.sin(timeMs / 26) * 2 * s.progress : jolt;
        pan.setPosition(s.x + shake, groundY + 3);
        hot.setPosition(s.x + shake, groundY + 3).setAlpha(s.pose === 'warn' ? s.progress * (0.8 + 0.2 * Math.sin(timeMs / 60)) : s.pose === 'strike' ? 1 : 0);
        // Las chispas suben dentro de la caja que pincha y se apagan con ella.
        const shown = s.pose === 'strike' ? Math.max(0, 1 + s.up / BRAZIER.box.h) : 0;
        for (let k = 0; k < SPARKS; k++) {
          const t = (timeMs / 520 + k / SPARKS) % 1;
          const star = sparks[k]!;
          star.setVisible(shown > 0.15);
          if (shown <= 0.15) continue;
          const spread = (((k * 37) % 11) / 10 - 0.5) * 44;
          star.setPosition(s.x + spread * (0.5 + 0.5 * t), groundY - COALS - t * (BRAZIER.box.h - COALS + 10) * shown).setScale(1.25 * (1 - 0.55 * t)).setAlpha(1 - t * 0.7).setAngle(timeMs / 4 + k * 50);
        }
      },
      gesture() {
        scene.tweens.addCounter({ from: 0, to: 1, duration: 180, onUpdate: (tw) => (jolt = Math.sin((tw.getValue() ?? 0) * Math.PI * 4) * 4), onComplete: () => (jolt = 0) });
      },
    };
  },
};

const falconLook: MotionLook = {
  shadow: true,
  warnSfx: 'arabes-halcon',
  art(scene, _spawn, _groundY, depth) {
    const body = piece(scene, 'arabes-halcon', 138, 0.55, 0.66);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    const tall = body.scaleY;
    return {
      draw(s, _part, baseY, timeMs) {
        const diving = s.pose === 'strike';
        const edge = diving ? Math.min(1, s.progress * 8, (1 - s.progress) * 8) : 0;
        // En lo alto aletea; al bajar se afila.
        body.scaleY = tall * (diving ? 1 - 0.3 * edge * (1 - s.progress) : 0.93 + 0.1 * Math.sin((timeMs / 1000) * (s.pose === 'warn' ? 4 : 2) * TAU));
        body.setAngle(28 * Math.cos(Math.PI * s.progress) * edge);
        all.setPosition(s.x, baseY - FALCON.box.h / 2 + (diving ? 0 : Math.sin(timeMs / 240) * 5));
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const peacockLook: MotionLook = {
  warnSfx: 'arabes-pavo',
  art(scene, _spawn, _groundY, depth) {
    const W = 168;
    const feet = { x: 0.5, y: 0.955 };
    const hinge = { x: 96 / 240, y: 104 / 170 };
    const fan = piece(scene, 'arabes-pavo-abanico', W, hinge.x, hinge.y).setPosition((hinge.x - feet.x) * W, (hinge.y - feet.y) * W * (170 / 240));
    const body = piece(scene, 'arabes-pavo', W, feet.x, feet.y);
    const all = scene.add.container(0, 0, [fan, body]).setDepth(depth);
    const full = fan.scaleX;
    return {
      draw(s, _part, baseY, timeMs) {
        // Cola plegada; para avisar la abre a tirones, como una máquina, y corre con ella abierta.
        const notch = s.pose === 'warn' ? Math.min(1, Math.ceil(s.progress * 6) / 5) : s.pose === 'strike' ? 1 - Math.max(0, (s.progress - 0.9) * 10) : 0;
        fan.setScale(full * (0.16 + 0.84 * notch), full * (0.5 + 0.5 * notch));
        const run = s.pose === 'strike' ? Math.sin(timeMs / 32) * 1.4 : 0;
        all.setPosition(s.x, baseY + 3 - Math.abs(run));
        all.scaleX = s.facing;
        body.setAngle(s.pose === 'warn' ? Math.sin(timeMs / 45) * 1.6 : 0);
      },
      gesture: () => pop(scene, all),
    };
  },
};

export const jerboa = motionView(JERBOA, jerboaLook);
export const locust = motionView(LOCUST, locustLook);
export const scorpion = motionView(SCORPION, scorpionLook);
export const brazier = motionView(BRAZIER, brazierLook);
export const falcon = motionView(FALCON, falconLook);
export const waterPeacock = motionView(WATER_PEACOCK, peacockLook);
