/**
 * Dibujo de los enemigos de Roma (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan los pone
 * `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { AMPHORA, BOAR, GOOSE, GUARD_DOG, HARBOR_RAT, MAGPIE } from './enemies';

const TAU = Math.PI * 2;

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  scene.tweens.killTweensOf(target);
  target.scaleY = 1;
  scene.tweens.add({ targets: target, scaleY: 1.1, duration: 100, yoyo: true });
}

/** Dibujo que mira a la derecha, de `w` × `h` px y con el punto (`ox`, `oy`), en fracciones, entre los pies. */
function standing(scene: Phaser.Scene, key: string, w: number, h: number, ox: number, oy: number, depth: number): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [scene.add.image(0, 0, key).setOrigin(ox, oy).setDisplaySize(w, h)]).setDepth(depth);
}

const ratLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const rat = standing(scene, 'roma-rata', 130, 63, 0.52, 0.93, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const step = Math.sin((timeMs / 1000) * 3.2 * TAU);
        rat.setPosition(s.x, baseY + 2 - Math.abs(step) * 3).setAngle(step * 1.8);
        rat.scaleX = s.facing;
      },
      gesture: () => pop(scene, rat),
    };
  },
};

/** La urraca, en el boceto: escala, centro del cuerpo y hombro de cada ala. */
const K = 0.52;
const BIRD = { x: 120, y: 98 } as const;

const magpieLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    /** Trozo del dibujo con su `viewBox` y el eje (`px`, `py`). */
    const part = (key: string, x: number, y: number, w: number, h: number, px: number, py: number): Phaser.GameObjects.Image =>
      scene.add.image((px - BIRD.x) * K, (py - BIRD.y) * K, key).setOrigin((px - x) / w, (py - y) / h).setDisplaySize(w * K, h * K);
    const far = part('roma-urraca-ala-lejos', 26, 12, 86, 88, 106, 92);
    const near = part('roma-urraca-ala', 114, 8, 70, 90, 126, 90);
    const body = part('roma-urraca', 0, 66, 226, 80, BIRD.x, BIRD.y);
    const all = scene.add.container(0, 0, [far, body, near]).setDepth(depth);
    const [farY, nearY] = [far.scaleY, near.scaleY];
    return {
      draw(s, _part, baseY, timeMs) {
        const lift = Math.sin((timeMs / 1000) * 2.6 * TAU);
        far.scaleY = farY * (0.55 + 0.45 * lift);
        near.scaleY = nearY * (0.55 + 0.45 * lift);
        all.setPosition(s.x, baseY - MAGPIE.box.h / 2 - lift * 3);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const gooseLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const goose = standing(scene, 'roma-oca', 122, 108, 0.45, 0.94, depth);
    let facing = 0;
    let honkAt = -Infinity;
    return {
      draw(s, _part, baseY, timeMs) {
        // Al darse la vuelta se estira y grazna; el sonido lo pone la vista solo si se ve en pantalla.
        if (facing !== 0 && facing !== s.facing) {
          honkAt = timeMs;
          warn(scene, spawn.x, 'roma-graznido', 0);
        }
        facing = s.facing;
        const call = Math.max(0, 1 - (timeMs - honkAt) / 500);
        const step = Math.sin((timeMs / 1000) * 1.4 * TAU);
        goose.setPosition(s.x, baseY + 2).setAngle(step * 3 - s.facing * 9 * call);
        goose.scaleX = s.facing;
        goose.scaleY = 1 + 0.07 * call;
      },
      gesture: () => pop(scene, goose),
    };
  },
};

const amphoraLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    // Tumbada y vista desde la boca: rueda sobre la panza.
    const pot = scene.add.image(0, 0, 'roma-anfora').setDisplaySize(50, 82).setOrigin(0.5, 0.5);
    const all = scene.add.container(0, 0, [pot]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const rock = s.pose === 'warn' ? Math.sin(timeMs / 70) * (4 + 9 * s.progress) : 0;
        pot.setAngle(78 + rock + (s.turn * 180) / Math.PI);
        // Gira alrededor de su centro: el hueco hasta el suelo cambia con el ángulo.
        const lie = Math.abs(Math.cos(pot.rotation));
        pot.y = -(23 + 15 * lie);
        all.setPosition(s.x, baseY + 2);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const boarLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const boar = standing(scene, 'roma-jabali', 138, 90, 0.48, 0.93, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const stopped = s.pose === 'stop';
        // Andando trota; parado agacha la cabeza y escarba.
        const beat = Math.sin((timeMs / 1000) * (stopped ? 3 : 2.2) * TAU);
        const dig = stopped ? Math.min(1, s.progress * 6, (1 - s.progress) * 6) : 0;
        boar.setPosition(s.x + (stopped ? beat * 2 : 0), baseY + 2 - (stopped ? 0 : Math.abs(beat) * 4)).setAngle(s.facing * (dig * 7 + (stopped ? beat * 1.5 : beat * 1.2)));
        boar.scaleX = s.facing;
      },
      gesture: () => pop(scene, boar),
    };
  },
};

const dogLook: MotionLook = {
  warnSfx: 'roma-grunido',
  art(scene, _spawn, _groundY, depth) {
    const dog = standing(scene, 'roma-perro', 142, 92, 0.48, 0.95, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // Vigila con la cabeza alta, se agacha para avisar y corre a zancadas.
        const warning = s.pose === 'warn';
        const running = s.pose === 'strike';
        const stride = running ? Math.sin((timeMs / 1000) * 3 * TAU) : 0;
        const low = warning ? Math.min(1, s.progress * 4) : 0;
        dog.setPosition(s.x + (warning ? Math.sin(timeMs / 28) * 1.5 - s.facing * 8 * low : 0), baseY + 2 - Math.abs(stride) * 9);
        dog.setAngle(s.facing * (running ? stride * 5 : warning ? 5 * low : -9));
        dog.scaleX = s.facing * (1 + 0.06 * low);
        dog.scaleY = 1 - 0.16 * low;
      },
      gesture: () => pop(scene, dog),
    };
  },
};

export const harborRat = motionView(HARBOR_RAT, ratLook);
export const magpie = motionView(MAGPIE, magpieLook);
export const goose = motionView(GOOSE, gooseLook);
export const amphora = motionView(AMPHORA, amphoraLook);
export const boar = motionView(BOAR, boarLook);
export const guardDog = motionView(GUARD_DOG, dogLook);
