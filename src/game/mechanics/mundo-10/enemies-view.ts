/**
 * Dibujo de los enemigos de los inventos (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan o caen
 * los pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakePiece } from '../../ui/bake';
import { drawGlow, IRON, IRON_DARK, NIGHT, steam, STEEL, STEEL_DARK, STEEL_LIGHT } from './art';
import { DROP_HAMMER, HAMMER_UP, IRON_BULL, LAMP_MOTH, STEAM_CART, VALVE, WINDUP_MOUSE } from './enemies';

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

const mouseLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const W = 138;
    const body = piece(scene, 'inventos-raton', W, 0.5, 0.96);
    // La llave sale del lomo: dibujada aparte para que gire.
    const key = piece(scene, 'inventos-llave', W * (56 / 240), 0.5, 0.5).setPosition(W * (104 / 240 - 0.5), -W * (82 / 240));
    const wide = key.scaleX;
    const all = scene.add.container(0, 0, [key, body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // La cuerda gira: vista de canto, la llave se estrecha y se ensancha.
        key.scaleX = wide * Math.cos((timeMs / 1000) * 1.6 * TAU);
        body.setAngle(Math.sin(timeMs / 70) * 1.3);
        all.setPosition(s.x, baseY + 3);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const mothLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const glow = drawGlow(scene, 0, 0, 120).setAlpha(0.5);
    const wings = piece(scene, 'inventos-polilla-alas', 132, 0.56, 0.52);
    const body = piece(scene, 'inventos-polilla', 81, 0.5, 0.46);
    const all = scene.add.container(0, 0, [glow, wings, body]).setDepth(depth);
    const wide = wings.scaleX;
    return {
      draw(s, _part, baseY, timeMs) {
        wings.scaleX = wide * (0.62 + 0.38 * Math.sin((timeMs / 1000) * 5 * TAU));
        glow.setAlpha(0.42 + 0.12 * Math.sin(timeMs / 210));
        all.setPosition(s.x, baseY - LAMP_MOTH.box.h / 2 - 2).setAngle(Math.sin(timeMs / 330) * 7);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const PUFFS = 3;

const cartLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const W = 132;
    const body = piece(scene, 'inventos-carretilla', W, 0.5, 0.97);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    const puffs = Array.from({ length: PUFFS }, () => steam(scene).setDepth(depth - 0.1));
    let facing = 0;
    return {
      draw(s, _part, baseY, timeMs) {
        // Silba al dar la vuelta, si se ve en pantalla.
        if (facing !== 0 && s.facing !== facing) warn(scene, spawn.x, 'inventos-silbato', 0);
        facing = s.facing;
        all.setPosition(s.x, baseY + 3 - Math.abs(Math.sin(timeMs / 110)) * 1.6);
        all.scaleX = s.facing;
        puffs.forEach((p, k) => {
          const age = (timeMs / 1500 + k / PUFFS) % 1;
          p.setPosition(s.x + s.facing * (W * 0.2 - age * 46), baseY - W * 0.66 - age * 52).setScale(0.14 + age * 0.34).setAlpha(0.8 * (1 - age));
        });
      },
      gesture: () => pop(scene, all),
    };
  },
};

const valveLook: MotionLook = {
  warnSfx: 'inventos-vapor',
  art(scene, _spawn, groundY, depth) {
    const W = 104;
    const pipe = piece(scene, 'inventos-valvula', W, 0.5, 0.97).setDepth(depth);
    const jet = Array.from({ length: 6 }, () => steam(scene).setDepth(depth).setVisible(false));
    const mouth = W * 0.52;
    let jolt = 0;
    return {
      draw(s, _part, _baseY, timeMs) {
        const shake = s.pose === 'warn' ? Math.sin(timeMs / 22) * 2.6 * s.progress : jolt;
        pipe.setPosition(s.x + shake, groundY + 3);
        // El vapor sube dentro de la caja que pincha; al avisar solo asoma.
        const shown = s.pose === 'strike' ? Math.max(0, 1 + s.up / VALVE.box.h) : s.pose === 'warn' ? 0.16 * s.progress : 0;
        const tall = (VALVE.box.h - mouth + 18) * shown;
        for (let k = 0; k < jet.length; k++) {
          const puff = jet[k]!;
          const t = (timeMs / 420 + k / jet.length) % 1;
          puff.setVisible(shown > 0.02);
          if (shown <= 0.02) continue;
          puff.setPosition(s.x + Math.sin(timeMs / 90 + k * 2) * 6 * t, groundY - mouth - t * tall).setScale((0.3 + 0.55 * t) * (0.4 + 0.6 * shown)).setAlpha(0.95 - 0.5 * t);
        }
      },
      gesture() {
        scene.tweens.addCounter({ from: 0, to: 1, duration: 180, onUpdate: (tw) => (jolt = Math.sin((tw.getValue() ?? 0) * Math.PI * 4) * 4), onComplete: () => (jolt = 0) });
      },
    };
  },
};

/** Alto del vástago del martillo: siempre llega a su viga. */
const ROD = HAMMER_UP + 34;

const hammerLook: MotionLook = {
  shadow: true,
  warnSfx: 'inventos-engranaje',
  art(scene, spawn, groundY, depth) {
    const top = groundY - HAMMER_UP - DROP_HAMMER.box.h - 40;
    const g = scene.add.graphics().setDepth(depth - 2);
    // La máquina: dos postes finos por detrás y una viga.
    for (const x of [-58, 48]) g.fillStyle(IRON_DARK).fillRect(spawn.x + x, top + 20, 10, groundY - top - 16).fillStyle(IRON).fillRect(spawn.x + x, top + 20, 4, groundY - top - 16);
    g.fillStyle(IRON).fillRoundedRect(spawn.x - 74, top, 148, 30, 8).fillStyle(IRON_DARK).fillRect(spawn.x - 74, top + 22, 148, 8);
    g.fillStyle(STEEL_LIGHT).fillCircle(spawn.x - 58, top + 12, 4).fillCircle(spawn.x + 58, top + 12, 4);
    bakePiece(scene, g, { x: spawn.x - 76, y: top, width: 152, height: groundY - top + 6 });
    const r = scene.add.graphics();
    r.fillStyle(STEEL_DARK).fillRect(-8, -ROD, 16, ROD).fillStyle(STEEL).fillRect(-8, -ROD, 9, ROD).fillStyle(NIGHT);
    const rod = bakePiece(scene, r, { x: -9, y: -ROD, width: 18, height: ROD });
    const head = piece(scene, 'inventos-martillo', 78, 0.5, 1);
    const all = scene.add.container(spawn.x, 0, [rod, head]).setDepth(depth - 1);
    // El vástago se esconde detrás de la viga.
    rod.setPosition(0, -48);
    const full = rod.scaleY;
    let was = '';
    return {
      draw(s, _part, baseY, timeMs) {
        const shake = s.pose === 'warn' ? Math.sin(timeMs / 24) * 2.4 * s.progress : 0;
        all.setPosition(s.x + shake, baseY + 2);
        rod.scaleY = (full * Math.max(1, baseY - 46 - top - 10)) / ROD;
        if (was === 'strike' && s.pose === 'recover') warn(scene, spawn.x, 'inventos-martillo', 0);
        was = s.pose;
      },
      gesture: () => pop(scene, head),
    };
  },
};

const bullLook: MotionLook = {
  warnSfx: 'inventos-vapor',
  art(scene, _spawn, _groundY, depth) {
    const W = 168;
    const body = piece(scene, 'inventos-toro', W, 0.5, 0.96);
    const snorts = Array.from({ length: 4 }, () => steam(scene).setVisible(false));
    const all = scene.add.container(0, 0, [body, ...snorts]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const running = s.pose === 'strike';
        const gait = running ? Math.sin(timeMs / 46) : 0;
        // Escarba y baja el morro antes de salir.
        const dip = s.pose === 'warn' ? Math.min(1, s.progress * 3) : running ? 1 - s.progress : 0;
        body.setAngle(dip * 5 + gait * 2 + (s.pose === 'warn' ? Math.sin(timeMs / 60) * 1.2 : 0));
        all.setPosition(s.x, baseY + 3 - Math.abs(gait) * 4);
        all.scaleX = s.facing;
        for (let k = 0; k < snorts.length; k++) {
          const t = (timeMs / 640 + k / snorts.length) % 1;
          const p = snorts[k]!;
          const on = s.pose === 'warn';
          p.setVisible(on);
          if (on) p.setPosition(W * 0.47 + t * 46, -30 - t * 12 + (k % 2) * 10).setScale(0.1 + t * 0.32).setAlpha(0.9 * (1 - t));
        }
      },
      gesture: () => pop(scene, all),
    };
  },
};

export const windupMouse = motionView(WINDUP_MOUSE, mouseLook);
export const lampMoth = motionView(LAMP_MOTH, mothLook);
export const steamCart = motionView(STEAM_CART, cartLook);
export const valve = motionView(VALVE, valveLook);
export const dropHammer = motionView(DROP_HAMMER, hammerLook);
export const ironBull = motionView(IRON_BULL, bullLook);
