/**
 * Dibujo de los enemigos del Renacimiento (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan los
 * pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakeShared } from '../../ui/bake';
import { AIR_SCREW, CLOCK_LION, LIZARD, PAINT_POT, PIGEON, ROOF_CAT } from './enemies';

const TAU = Math.PI * 2;

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container, up = 1.1): void {
  scene.tweens.killTweensOf(target);
  target.scaleY = 1;
  scene.tweens.add({ targets: target, scaleY: up, duration: 100, yoyo: true });
}

/** Dibujo que mira a la derecha, de `w` × `h` px y con el punto (`ox`, `oy`), en fracciones, entre los pies. */
function standing(scene: Phaser.Scene, key: string, w: number, h: number, ox: number, oy: number, depth: number): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [scene.add.image(0, 0, `renacimiento-${key}`).setOrigin(ox, oy).setDisplaySize(w, h)]).setDepth(depth);
}

const lizardLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = standing(scene, 'lagartija', 116, 82, 0.55, 0.78, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // Culebrea: el cuerpo se dobla un poco a cada paso.
        const step = Math.sin((timeMs / 1000) * 3.2 * TAU);
        body.setPosition(s.x, baseY + 3).setAngle(step * 3.5);
        body.scaleX = s.facing * (1 + step * 0.03);
      },
      gesture: () => pop(scene, body, 1.15),
    };
  },
};

const screwLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const body = standing(scene, 'tornillo', 126, 89, 0.5, 0.52, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // La vela da vueltas: el dibujo se estrecha y se ensancha sin llegar a cerrarse.
        body.setPosition(s.x, baseY - AIR_SCREW.box.h / 2).setAngle(Math.sin(timeMs / 420) * 5);
        body.scaleX = 0.86 + 0.14 * Math.cos(timeMs / 70);
      },
      gesture: () => pop(scene, body),
    };
  },
};

const pigeonLook: MotionLook = {
  shadow: true,
  art(scene, spawn, _groundY, depth) {
    const birds = Array.from({ length: spawn.of }, () => standing(scene, 'paloma', 84, 55, 0.52, 0.6, depth));
    return {
      draw(s, part, baseY, timeMs) {
        const bird = birds[part]!;
        const flap = Math.sin((timeMs / 1000) * 3.4 * TAU + part * 2);
        bird.setPosition(s.x, baseY - PIGEON.box.h / 2 + flap * 2).setAngle(s.facing * flap * 4);
        bird.scaleX = s.facing;
        bird.scaleY = 1 + flap * 0.1;
      },
      gesture: () => pop(scene, birds[0]!),
    };
  },
};

const BUBBLES = 3;
const potLook: MotionLook = {
  warnSfx: 'renacimiento-burbuja',
  art(scene, spawn, groundY, depth) {
    const jet = scene.add.image(spawn.x, groundY - 46, 'renacimiento-salpicadura').setOrigin(0.5, 1).setDisplaySize(86, 120).setDepth(depth - 0.1).setVisible(false);
    const full = jet.scaleY;
    const bubbles = Array.from({ length: BUBBLES }, () =>
      bakeShared(scene, 'renacimiento-burbuja', { x: -9, y: -9, width: 18, height: 18 }, (g) => void g.fillStyle(0xc9473a).fillCircle(0, 0, 8).fillStyle(0xe7867c).fillCircle(-2, -3, 3)).setDepth(depth - 0.05).setVisible(false),
    );
    // El bote tapa la raíz del chorro. Su boca queda a unos 50 px: la caja que pincha empieza en el suelo porque también él moja.
    const pot = standing(scene, 'bote', 66, 58, 0.5, 0.97, depth).setPosition(spawn.x, groundY + 2);
    return {
      draw(s, _part, _baseY, timeMs) {
        const up = s.pose === 'strike' ? Math.max(0, (groundY - _baseY + PAINT_POT.box.h) / PAINT_POT.box.h) : 0;
        jet.setVisible(up > 0.05);
        if (up > 0.05) jet.scaleY = full * Math.min(1, up);
        const warnNow = s.pose === 'warn';
        pot.setAngle(warnNow ? Math.sin(timeMs / 45) * (2 + 4 * s.progress) : 0);
        for (let k = 0; k < BUBBLES; k++) {
          const b = bubbles[k]!;
          b.setVisible(warnNow);
          if (!warnNow) continue;
          const u = (timeMs / 420 + k / BUBBLES) % 1;
          b.setPosition(spawn.x + (k - 1) * 13, groundY - 48 - u * 26).setScale(0.5 + 0.8 * u);
        }
      },
      gesture: () => pop(scene, pot),
    };
  },
};

const lionLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const body = standing(scene, 'leon', 128, 90, 0.48, 0.97, depth);
    let was = false;
    return {
      draw(s, _part, baseY, timeMs) {
        const stopped = s.pose === 'stop';
        // Al pararse se da cuerda: un traqueteo corto y el sonido de la llave.
        if (stopped && !was) warn(scene, spawn.x, 'renacimiento-cuerda', 0);
        was = stopped;
        // Anda a golpes de mecanismo, no con suavidad.
        const beat = stopped ? 0 : Math.round(Math.sin((timeMs / 1000) * 1.4 * TAU) * 2) / 2;
        const wind = stopped ? Math.sin(timeMs / 38) * 1.4 * (1 - s.progress) : 0;
        body.setPosition(s.x, baseY + 2 - Math.abs(beat) * 3).setAngle(beat * 3 + wind);
        body.scaleX = s.facing;
      },
      gesture: () => pop(scene, body),
    };
  },
};

const catLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = standing(scene, 'gato', 122, 86, 0.5, 0.95, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const ready = s.pose === 'warn' ? s.progress : 0;
        const leap = s.pose === 'strike' ? Math.abs(Math.sin(s.progress * Math.PI * 4)) : 0;
        // Se agacha y se menea antes de salir corriendo.
        body.setPosition(s.x + Math.sin(timeMs / 60) * 3 * ready, baseY + 2 - leap * 7).setAngle(s.facing * (ready * 5 - leap * 4));
        body.scaleX = s.facing * (1 + 0.06 * leap);
        body.scaleY = 1 - 0.22 * ready;
      },
      gesture: () => pop(scene, body),
    };
  },
};

export const lizard = motionView(LIZARD, lizardLook);
export const airScrew = motionView(AIR_SCREW, screwLook);
export const pigeon = motionView(PIGEON, pigeonLook);
export const paintPot = motionView(PAINT_POT, potLook);
export const clockLion = motionView(CLOCK_LION, lionLook);
export const roofCat = motionView(ROOF_CAT, catLook);
