/**
 * Dibujo de los enemigos de la inteligencia artificial (`enemies.ts`). El movimiento, las cajas y la sombra de los que
 * vuelan o caen los pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BAD, drawGlow, STEEL, STEEL_DARK } from './art';
import { CLAW_ARM, CLAW_UP, GLITCH_BUG, LOST_DRONE, SPARK, VACUUM_BOT, WINGED_MAIL } from './enemies';

const TAU = Math.PI * 2;

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container | Phaser.GameObjects.Image): void {
  const size = (target.getData('sy') as number | undefined) ?? target.scaleY;
  target.setData('sy', size);
  scene.tweens.killTweensOf(target);
  target.scaleY = size;
  scene.tweens.add({ targets: target, scaleY: size * 1.1, duration: 100, yoyo: true });
}

/** Imagen de `w` px de ancho con el punto (`ox`, `oy`), en fracciones, en el (0, 0). */
function piece(scene: Phaser.Scene, key: string, w: number, ox: number, oy: number): Phaser.GameObjects.Image {
  const img = scene.add.image(0, 0, key).setOrigin(ox, oy);
  return img.setScale(w / img.width);
}

const PIXELS = [0x5fd6c4, 0xc25fd0, 0xff8f6b, 0x5fd6c4, 0xc25fd0] as const;

const bugLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = piece(scene, 'ia-bicho', 106, 0.55, 0.86);
    const ghost = piece(scene, 'ia-bicho', 106, 0.55, 0.86).setTint(0x5fd6c4).setAlpha(0);
    const bits = PIXELS.map((c, k) => scene.add.rectangle(0, 0, 7 - (k % 2) * 2, 7 - (k % 2) * 2, c));
    const all = scene.add.container(0, 0, [ghost, body, ...bits]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const frozen = s.pose === 'stop';
        // Corre a saltitos de un cuadro; parado, la imagen se queda colgada con su eco al lado.
        const hop = frozen ? 0 : Math.round(Math.abs(Math.sin(timeMs / 80)) * 2) * 3;
        all.setPosition(s.x, baseY + 3 - hop);
        all.scaleX = s.facing;
        ghost.setAlpha(frozen && Math.floor(timeMs / 130) % 3 === 0 ? 0.6 : 0).setX(Math.floor(timeMs / 260) % 2 ? 7 : -7);
        body.setAlpha(frozen ? 0.86 : 1);
        for (let k = 0; k < bits.length; k++) {
          const t = (timeMs / (frozen ? 2600 : 900) + k / bits.length) % 1;
          bits[k]!.setPosition(-34 - t * 34, -14 - ((k * 23) % 40) - t * 12).setAlpha(1 - t);
        }
      },
      gesture: () => pop(scene, all),
    };
  },
};

const mailLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const all = piece(scene, 'ia-correo', 128, 0.5, 0.56).setDepth(depth);
    const size = all.scaleX;
    return {
      draw(s, _part, baseY, timeMs) {
        const beat = Math.sin((timeMs / 1000) * 2.6 * TAU);
        all.setPosition(s.x, baseY - WINGED_MAIL.box.h / 2 + beat * 3).setAngle(Math.sin(timeMs / 380) * 6);
        all.scaleX = size * (0.95 + beat * 0.05);
        all.scaleY = size * (0.95 - beat * 0.07);
      },
      gesture: () => scene.tweens.add({ targets: all, alpha: 0.5, duration: 90, yoyo: true }),
    };
  },
};

const BOLTS = 3;
const sparkLook: MotionLook = {
  warnSfx: 'ia-chispa',
  art(scene, _spawn, groundY, depth) {
    const base = piece(scene, 'ia-chispas-base', 144, 0.5, 0.9).setDepth(depth);
    const glow = drawGlow(scene, 0, 0, 90).setDepth(depth - 0.1).setAlpha(0);
    const bolts = Array.from({ length: BOLTS }, () => piece(scene, 'ia-chispa', 74, 0.5, 0.97).setDepth(depth).setVisible(false));
    const size = bolts[0]!.scaleX;
    let jolt = 0;
    return {
      draw(s, _part, _baseY, timeMs) {
        const warning = s.pose === 'warn';
        const shown = s.pose === 'strike' ? Math.max(0, 1 + s.up / SPARK.box.h) : 0;
        base.setPosition(s.x + jolt + (warning ? Math.sin(timeMs / 24) * 2 * s.progress : 0), groundY + 4);
        // El cable parpadea cada vez más deprisa antes de saltar.
        const blink = Math.floor(timeMs / (170 - 110 * s.progress)) % 2 === 0;
        glow.setPosition(s.x, groundY - 20 - shown * 40).setAlpha(warning ? (blink ? 0.9 : 0.15) : shown * 0.8);
        for (let k = 0; k < BOLTS; k++) {
          const b = bolts[k]!;
          const up = k * 34;
          const on = shown > 0.05 && up < shown * (SPARK.box.h - 30);
          b.setVisible(on);
          if (!on) continue;
          const flip = Math.floor(timeMs / 70 + k) % 2 ? 1 : -1;
          b.setPosition(s.x + flip * 3, groundY - 14 - up).setScale(size * flip * (0.75 + 0.25 * shown), size * (0.85 + ((k + Math.floor(timeMs / 70)) % 3) * 0.1));
        }
      },
      gesture() {
        scene.tweens.addCounter({ from: 0, to: 1, duration: 180, onUpdate: (tw) => (jolt = Math.sin((tw.getValue() ?? 0) * Math.PI * 4) * 4), onComplete: () => (jolt = 0) });
      },
    };
  },
};

const droneLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const all = piece(scene, 'ia-dron-perdido', 104, 0.5, 0.58).setDepth(depth);
    const light = drawGlow(scene, 0, 0, 46, BAD).setDepth(depth + 0.1);
    return {
      draw(s, _part, baseY, timeMs) {
        const y = baseY - LOST_DRONE.box.h / 2;
        // Se inclina hacia donde va y tiembla: no sabe por dónde seguir.
        all.setPosition(s.x, y + Math.sin(timeMs / 40) * 1.2).setAngle(s.facing * 9 + Math.sin(timeMs / 170) * 5);
        light.setPosition(s.x, y + 1).setAlpha(Math.floor(timeMs / 300) % 2 ? 0.8 : 0.2);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const vacuumLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const body = piece(scene, 'ia-aspirador', 118, 0.55, 0.9);
    const light = drawGlow(scene, 6, -46, 40).setAlpha(0);
    const all = scene.add.container(0, 0, [body, light]).setDepth(depth);
    const motes = Array.from({ length: 3 }, () => scene.add.circle(0, 0, 4, 0xb9a98a).setDepth(depth - 0.1));
    let facing = 0;
    let turned = -Infinity;
    return {
      draw(s, _part, baseY, timeMs) {
        // Pita al dar la vuelta, si se ve en pantalla.
        if (facing !== 0 && s.facing !== facing) {
          warn(scene, spawn.x, 'ia-pitido', 0);
          turned = timeMs;
        }
        facing = s.facing;
        light.setAlpha(timeMs - turned < 700 ? 1 : 0.25);
        all.setPosition(s.x, baseY + 3 - Math.abs(Math.sin(timeMs / 90)));
        all.scaleX = s.facing;
        // Se traga el polvo que tiene delante.
        for (let k = 0; k < motes.length; k++) {
          const t = (timeMs / 800 + k / motes.length) % 1;
          motes[k]!.setPosition(s.x + s.facing * (96 - 42 * t), baseY - 4 - Math.sin(t * Math.PI) * (6 + k * 4)).setAlpha(Math.sin(t * Math.PI) * 0.9);
        }
      },
      gesture: () => pop(scene, all),
    };
  },
};

/** La imagen de la garra lleva su carril, de 32 px de alto: aquí va aparte y solo baja lo demás. */
const GRIP = { top: 72, bottom: 154, tall: 160, wide: 240 } as const;
const GRIP_W = 168;

const clawLook: MotionLook = {
  shadow: true,
  warnSfx: 'ia-garra',
  art(scene, spawn, groundY, depth) {
    const k = GRIP_W / GRIP.wide;
    const gripH = (GRIP.bottom - GRIP.top) * k;
    const railY = groundY - CLAW_UP - gripH - 52;
    const g = scene.add.graphics().setDepth(depth - 2);
    g.fillStyle(0x4a5268).fillRoundedRect(spawn.x - 92, railY, 184, 15, 5);
    g.fillStyle(0x8fa0b2);
    for (let x = -80; x < 84; x += 20) g.fillRect(spawn.x + x, railY + 6, 6, 3);
    for (const x of [-84, 76]) g.fillStyle(0x4a5268).fillRect(spawn.x + x, 0, 8, railY + 4);
    g.fillStyle(0x6e7f92).fillRoundedRect(spawn.x - 26, railY + 8, 52, 20, 6);
    bakePiece(scene, g, { x: spawn.x - 92, y: 0, width: 184, height: railY + 30 });
    const rod = bakeShared(scene, 'ia-vastago', { x: -7, y: 0, width: 14, height: 100 }, (r) => r.fillStyle(STEEL_DARK).fillRect(-6, 0, 12, 100).fillStyle(STEEL).fillRect(-6, 0, 6, 100)).setDepth(depth - 1.1);
    const head = scene.add.image(0, 0, 'ia-garra').setDepth(depth - 1);
    const px = head.height / GRIP.tall;
    head.setCrop(0, GRIP.top * px, head.width, (GRIP.bottom - GRIP.top + 1) * px);
    head.setOrigin(0.5, GRIP.bottom / GRIP.tall).setScale(GRIP_W / head.width);
    const light = drawGlow(scene, 0, 0, 74, BAD).setDepth(depth - 0.9).setAlpha(0);
    const eyeUp = (GRIP.bottom - 85) * k;
    return {
      draw(s, _part, baseY, timeMs) {
        const warning = s.pose === 'warn';
        const x = s.x + (warning ? Math.sin(timeMs / 24) * 2.4 * s.progress : 0);
        head.setPosition(x, baseY + 3);
        rod.setPosition(x, railY + 22);
        rod.scaleY = Math.max(0.05, (baseY + 3 - gripH - railY - 20) / 100);
        light.setPosition(x, baseY + 3 - eyeUp).setAlpha(warning ? 0.45 + 0.55 * s.progress : s.pose === 'strike' ? 1 : 0);
      },
      gesture: () => pop(scene, head),
    };
  },
};

export const glitchBug = motionView(GLITCH_BUG, bugLook);
export const wingedMail = motionView(WINGED_MAIL, mailLook);
export const spark = motionView(SPARK, sparkLook);
export const lostDrone = motionView(LOST_DRONE, droneLook);
export const vacuumBot = motionView(VACUUM_BOT, vacuumLook);
export const clawArm = motionView(CLAW_ARM, clawLook);
