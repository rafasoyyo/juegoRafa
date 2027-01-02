/**
 * Dibujo de los enemigos de los caballeros (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan los
 * pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakeShared } from '../../ui/bake';
import * as art from './art';
import { DRAGON_KITE, DRAGONFLY, DUMMY, DUMMY_CENTRE, HAY_BALE, RAM, WALKING_ARMOR } from './enemies';

const TAU = Math.PI * 2;

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container | Phaser.GameObjects.Image, up = 1.1): void {
  scene.tweens.killTweensOf(target);
  const base = target.getData('sy') as number | undefined ?? 1;
  target.scaleY = base;
  scene.tweens.add({ targets: target, scaleY: base * up, duration: 100, yoyo: true });
}

/** Dibujo que mira a la derecha, de `w` × `h` px y con el punto (`ox`, `oy`), en fracciones, entre los pies. */
function standing(scene: Phaser.Scene, key: string, w: number, h: number, ox: number, oy: number, depth: number): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [scene.add.image(0, 0, key).setOrigin(ox, oy).setDisplaySize(w, h)]).setDepth(depth);
}

const ramLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const ram = standing(scene, 'caballeros-carnero', 136, 83, 0.47, 0.97, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const step = Math.sin((timeMs / 1000) * 1.9 * TAU);
        ram.setPosition(s.x, baseY + 2 - Math.abs(step) * 3).setAngle(s.facing * 3 + step * 1.4);
        ram.scaleX = s.facing;
      },
      gesture: () => pop(scene, ram),
    };
  },
};

const dragonflyLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const fly = standing(scene, 'caballeros-libelula', 124, 86, 0.55, 0.62, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // Las alas vibran: un temblor pequeño del dibujo entero.
        fly.setPosition(s.x, baseY - DRAGONFLY.box.h / 2 + Math.sin(timeMs / 24) * 1.6);
        fly.scaleX = s.facing;
      },
      gesture: () => pop(scene, fly),
    };
  },
};

const ARM = { w: DUMMY.box.w, len: 88 } as const;
const dummyLook: MotionLook = {
  shadow: true,
  art(scene, spawn, groundY, depth) {
    // El poste y el saco no se mueven; los brazos, con un escudo y un saquito, giran delante.
    const post = scene.add.image(spawn.x, groundY + 4, 'caballeros-muneco').setOrigin(0.5, 1).setDisplaySize(58, 176).setDepth(depth - 0.2);
    post.setData('sy', post.scaleY);
    const bar = bakeShared(scene, 'caballeros-brazo', { x: -6, y: -7, width: ARM.len + 6, height: 14 }, (g) => {
      g.fillStyle(art.WOOD_DARK).fillRoundedRect(-6, -6, ARM.len, 13, 6);
      g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-6, -6, ARM.len, 8, 4);
    });
    const bar2 = scene.add.image(0, 0, bar.texture.key, bar.frame.name).setOrigin(bar.originX, bar.originY).setScale(bar.scaleX, bar.scaleY);
    const arms = [bar, bar2];
    const ends = [art.sector(scene, 'escudo', 12, 24), scene.add.image(0, 0, 'caballeros-paca').setDisplaySize(44, 44)];
    for (const a of arms) a.setPosition(spawn.x, groundY - DUMMY_CENTRE).setDepth(depth);
    for (const e of ends) e.setDepth(depth + 0.1);
    return {
      draw(s, part, baseY) {
        const y = baseY - DUMMY.box.h / 2;
        arms[part]!.rotation = Math.atan2(y - (groundY - DUMMY_CENTRE), s.x - spawn.x);
        ends[part]!.setPosition(s.x, y);
      },
      gesture: () => pop(scene, post, 1.05),
    };
  },
};

const baleLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const bale = scene.add.image(0, 0, 'caballeros-paca').setDisplaySize(66, 66);
    const all = scene.add.container(0, 0, [bale]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const rock = s.pose === 'warn' ? Math.sin(timeMs / 75) * (3 + 9 * s.progress) : 0;
        bale.setAngle(rock + (s.turn * 180) / Math.PI).setPosition(rock * 0.5, -31);
        all.setPosition(s.x, baseY + 2);
      },
      gesture: () => pop(scene, all),
    };
  },
};

const kiteLook: MotionLook = {
  shadow: true,
  warnSfx: 'caballeros-tela',
  art(scene, _spawn, _groundY, depth) {
    const kite = standing(scene, 'caballeros-cometa', 168, 119, 0.62, 0.6, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const flap = Math.sin((timeMs / 1000) * (s.pose === 'strike' ? 2.4 : 1.2) * TAU);
        // Baja de morro y sube con la cabeza alta.
        const tilt = s.pose === 'strike' ? (1 - 2 * s.progress) * 22 : s.pose === 'warn' ? 10 * s.progress : 0;
        kite.setPosition(s.x, baseY - DRAGON_KITE.box.h / 2 + flap * 3).setAngle(s.facing * tilt + flap * 2);
        kite.scaleX = s.facing;
      },
      gesture: () => pop(scene, kite),
    };
  },
};

const armorLook: MotionLook = {
  art(scene, spawn, _groundY, depth) {
    const armor = standing(scene, 'caballeros-armadura', 92, 116, 0.5, 0.98, depth);
    let stepWas = 0;
    return {
      draw(s, _part, baseY, timeMs) {
        const stopped = s.pose === 'stop';
        const swing = stopped ? 0 : Math.sin((timeMs / 1000) * 1.3 * TAU);
        // Un paso de lata cada vez que cambia de pie, si se ve en pantalla.
        if (Math.sign(swing) !== stepWas && swing !== 0) warn(scene, spawn.x, 'caballeros-lata', 0);
        stepWas = Math.sign(swing);
        // Se para a subirse la visera: se agacha y se estira.
        const dip = stopped ? Math.min(1, s.progress * 5, (1 - s.progress) * 5) : 0;
        armor.setPosition(s.x, baseY + 2 - Math.abs(swing) * 3).setAngle(swing * 4 + s.facing * dip * 6);
        armor.scaleX = s.facing;
        armor.scaleY = 1 - 0.1 * dip;
      },
      gesture: () => pop(scene, armor),
    };
  },
};

export const ram = motionView(RAM, ramLook);
export const dragonfly = motionView(DRAGONFLY, dragonflyLook);
export const dummy = motionView(DUMMY, dummyLook);
export const hayBale = motionView(HAY_BALE, baleLook);
export const dragonKite = motionView(DRAGON_KITE, kiteLook);
export const walkingArmor = motionView(WALKING_ARMOR, armorLook);
