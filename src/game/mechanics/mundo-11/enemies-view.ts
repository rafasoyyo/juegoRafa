/**
 * Dibujo de los enemigos del universo (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan o caen los
 * pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakePiece } from '../../ui/bake';
import { glow, METAL } from './art';
import { CARGO_ROVER, EYE_PROBE, LITTLE_COMET, METEOR, ORBIT_UP, PATROL_BOT, SATELLITE } from './enemies';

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

const roverLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = piece(scene, 'universo-carrito', 124, 0.5, 0.98);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // Traquetea por las piedras.
        body.setAngle(Math.sin(timeMs / 90) * 1.5);
        all.setPosition(s.x, baseY + 3 - Math.abs(Math.sin(timeMs / 130)) * 2);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const probeLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const W = 128;
    const fire = glow(scene, 0, 36, 40, 0xffb45a);
    const body = piece(scene, 'universo-sonda', W, 0.5, 0.5);
    const all = scene.add.container(0, 0, [fire, body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        fire.setAlpha(0.55 + 0.35 * Math.sin(timeMs / 60));
        all.setPosition(s.x, baseY - EYE_PROBE.box.h / 2).setAngle(Math.sin(timeMs / 420) * 6);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const satelliteLook: MotionLook = {
  shadow: true,
  art(scene, spawn, groundY, depth) {
    const cy = groundY - ORBIT_UP;
    const r = spawn.travel;
    const up = SATELLITE.reach(spawn).to - spawn.x;
    const g = scene.add.graphics().setDepth(depth - 2);
    // Su órbita, a trazos: se ve por dónde va a pasar.
    g.lineStyle(3, METAL, 0.55);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      g.lineBetween(spawn.x + Math.cos(a) * r, cy + Math.sin(a) * 92, spawn.x + Math.cos(a + 0.12) * r, cy + Math.sin(a + 0.12) * 92);
    }
    bakePiece(scene, g, { x: spawn.x - up - 4, y: cy - 98, width: 2 * up + 8, height: 196 });
    const body = piece(scene, 'universo-satelite', 124, 0.5, 0.52);
    const light = glow(scene, 0, -31, 34, 0xff6b5e);
    const all = scene.add.container(0, 0, [body, light]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        light.setAlpha(Math.sin(timeMs / 190) > 0 ? 0.9 : 0.1);
        all.setPosition(s.x, baseY - SATELLITE.box.h / 2).setAngle(Math.sin(timeMs / 600) * 8);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const meteorLook: MotionLook = {
  shadow: true,
  warnSfx: 'universo-polvo',
  art(scene, spawn, groundY, depth) {
    const rock = piece(scene, 'universo-meteorito', 74, 0.48, 0.97).setDepth(depth);
    const puffs = Array.from({ length: 5 }, () => scene.add.image(spawn.x, groundY, 'dust').setDepth(depth).setTint(0xbfa9b2).setVisible(false));
    return {
      draw(s, _part, baseY) {
        // Solo se ve cayendo; al romperse, el polvo se abre.
        rock.setVisible(s.pose === 'strike').setPosition(s.x, baseY + 4);
        const open = s.pose === 'recover' ? Math.min(1, s.progress * 1.6) : 1;
        for (let k = 0; k < puffs.length; k++) {
          const p = puffs[k]!;
          p.setVisible(open < 1);
          if (open < 1) p.setPosition(s.x + (k - 2) * (10 + 26 * open), groundY - 14 - Math.sin(open * Math.PI) * (20 - Math.abs(k - 2) * 7)).setScale(1.1 + open).setAlpha(0.8 * (1 - open));
        }
      },
      gesture: () => pop(scene, rock),
    };
  },
};

const patrolLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const W = 124;
    const k = W / 184;
    const body = piece(scene, 'universo-patrulla', W, 0.5, 0.98);
    const dish = piece(scene, 'universo-patrulla-antena', 84 * k, 0.32, 0.5).setPosition((112 - 102) * k, -(176 - 16) * k);
    const wide = dish.scaleX;
    const all = scene.add.container(0, 0, [body, dish]).setDepth(depth);
    let was = 'move';
    return {
      draw(s, _part, baseY, timeMs) {
        // Parado gira la antena; al empezar, pita.
        dish.scaleX = s.pose === 'stop' ? wide * Math.cos((timeMs / 1000) * 1.3 * TAU) : wide;
        if (s.pose === 'stop' && was !== 'stop') warn(scene, spawn.x, 'universo-pitido', 0);
        was = s.pose;
        all.setPosition(s.x, baseY + 3 - (s.pose === 'move' ? Math.abs(Math.sin(timeMs / 120)) * 2 : 0));
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const cometLook: MotionLook = {
  shadow: true,
  warnSfx: 'universo-estrella',
  art(scene, _spawn, _groundY, depth) {
    // La cabeza, abajo a la derecha del dibujo, cae en la caja que pincha.
    const body = piece(scene, 'universo-cometita', 142, 0.76, 0.68);
    const halo = glow(scene, 0, 0, 110, 0xb9e4fa);
    const all = scene.add.container(0, 0, [halo, body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const waiting = s.pose === 'hide' || s.pose === 'warn';
        halo.setAlpha(s.pose === 'warn' ? 0.35 + 0.5 * Math.abs(Math.sin(timeMs / 110)) : 0.4);
        // Baja de cabeza, pasa plano y sube.
        const tilt = s.pose === 'strike' ? 24 - 62 * s.progress : 18;
        all.setPosition(s.x, baseY - LITTLE_COMET.box.h / 2 + (waiting ? Math.sin(timeMs / 380) * 6 : 0)).setAngle(tilt * s.facing);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

export const cargoRover = motionView(CARGO_ROVER, roverLook);
export const eyeProbe = motionView(EYE_PROBE, probeLook);
export const satellite = motionView(SATELLITE, satelliteLook);
export const meteor = motionView(METEOR, meteorLook);
export const patrolBot = motionView(PATROL_BOT, patrolLook);
export const littleComet = motionView(LITTLE_COMET, cometLook);
