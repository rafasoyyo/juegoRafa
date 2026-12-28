/**
 * Dibujo de los enemigos de la prehistoria (`enemies.ts`). El movimiento, las cajas y la sombra los pone
 * `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { warn } from '../../enemies/warn';
import { bakeShape, bakeShared } from '../../ui/bake';
import { SNOW, SNOW_SHADE } from './art';
import { CAVE_BAT, ICICLE, ICICLE_UP, RAVEN, SABERTOOTH, WOOLLY_RHINO } from './enemies';

const ICE = 0x9fd0e0;
const ICE_LIGHT = 0xd8eff5;
const BARK = 0xe6e2da;
const BARK_SHADE = 0xb9b6b4;
const BARK_DARK = 0x3a3438;
const ROOF = 0x5f6f88;
const ROOF_LIGHT = 0x7c8da6;
const ROOF_DARK = 0x48566d;

const smooth = (u: number): number => u * u * (3 - 2 * u);

/** Pequeño salto de tamaño al chocar con Rufo. */
const pop = (scene: Phaser.Scene, targets: Phaser.GameObjects.Container[]): void => {
  scene.tweens.killTweensOf(targets);
  for (const t of targets) t.setScale(1);
  scene.tweens.add({ targets, scaleY: 1.1, duration: 100, yoyo: true });
};

// --- Rinoceronte lanudo ------------------------------------------------------------------------

const RHINO = { w: 118, h: 82 };
const TROT_HZ = 2.4;

const rhinoLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const body = scene.add.image(0, 0, 'prehistoria-rinoceronte').setOrigin(0.5, 1).setDisplaySize(RHINO.w, RHINO.h);
    const rhino = scene.add.container(0, 0, [body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const step = Math.sin((timeMs / 1000) * TROT_HZ * 2 * Math.PI);
        rhino.setPosition(s.x, baseY + 3 - Math.abs(step) * 3).setAngle(step * 2);
        body.setFlipX(s.facing < 0);
      },
      gesture: () => pop(scene, [rhino]),
    };
  },
};

// --- Cuervo ------------------------------------------------------------------------------------

const CROW = { w: 92, h: 52 };
const CROW_FLAP_HZ = 2.2;

const ravenLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    // El ala gira en el hombro: una por delante y otra, más oscura, por detrás.
    const wing = (x: number): Phaser.GameObjects.Image => scene.add.image(x, -6, 'prehistoria-cuervo-ala').setOrigin(0.9, 0.9).setDisplaySize(46, 52);
    const far = wing(12).setTint(0x9aa3bd);
    const body = scene.add.image(0, 0, 'prehistoria-cuervo').setDisplaySize(CROW.w, CROW.h);
    const near = wing(2);
    const { scaleY } = near;
    const flock = scene.add.container(0, 0, [far, body, near]);
    const bird = scene.add.container(0, 0, [flock]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const flap = Math.sin((timeMs / 1000) * CROW_FLAP_HZ * 2 * Math.PI);
        near.scaleY = scaleY * (0.35 + 0.65 * flap);
        far.scaleY = scaleY * (0.35 + 0.6 * flap);
        bird.setPosition(s.x, baseY - RAVEN.box.h / 2 - flap * 3);
        flock.scaleX = s.facing;
      },
      gesture: () => pop(scene, [bird]),
    };
  },
};

// --- Carámbano ---------------------------------------------------------------------------------

const ICICLE_W = 50;
const ICICLE_H = 108;
/** El tronco queda a un lado, con la rama por encima del carámbano. */
const TREE_X = 84;
const DUST = 5;
const SHARDS = 6;
const SHATTER_MS = 420;

/** Abedul nevado con la rama sobre (0, 0); el tronco baja `drop` px y se estrecha hacia arriba. */
function drawTree(scene: Phaser.Scene, drop: number): Phaser.GameObjects.Image {
  return bakeShared(scene, 'abedul-rama', { x: -TREE_X - 80, y: -140, width: TREE_X + 140, height: drop + 146 }, (g) => {
    const x = -TREE_X;
    const poly = (color: number, ...at: number[]): void => {
      const points = Array.from({ length: at.length / 2 }, (_, i) => ({ x: at[2 * i]!, y: at[2 * i + 1]! }));
      g.fillStyle(color).fillPoints(points as Phaser.Math.Vector2[], true);
    };
    // Ramas: la que sujeta el carámbano y dos ramitas.
    poly(BARK_SHADE, x, 34, x, 8, x + 40, -8, 34, -16, 50, -24, 40, -7, x + 46, 6);
    poly(BARK_SHADE, x, -40, x - 58, -86, x - 52, -90, x, -58);
    poly(BARK_SHADE, x, -66, x + 46, -112, x + 51, -107, x, -48);
    poly(BARK, x - 19, drop + 4, x - 8, -128, x + 6, -128, x + 19, drop + 4);
    poly(BARK_SHADE, x + 5, drop + 4, x + 1, -128, x + 6, -128, x + 19, drop + 4);
    g.fillStyle(BARK_DARK);
    for (let y = -96, k = 0; y < drop - 16; y += 38 + (k % 3) * 9, k++) g.fillRoundedRect(x - 9 + (k % 2) * 7, y, 10 + (k % 3) * 3, 4, 2);
    // Nieve posada en las ramas y al pie.
    g.fillStyle(SNOW_SHADE).fillEllipse(-8, -14, 74, 14).fillEllipse(x + 1, drop + 2, 62, 12);
    g.fillStyle(SNOW).fillEllipse(-10, -18, 72, 13).fillEllipse(-46, -10, 38, 11).fillEllipse(x - 1, -128, 24, 14);
    g.fillEllipse(x - 44, -82, 30, 10).fillEllipse(x + 40, -106, 26, 10).fillEllipse(x, drop, 60, 10);
  });
}

/** Nombre del árbol en la escena, para que `hangFromRoof` lo encuentre. */
const TREE = 'prehistoria-rama';
const ROOF_W = 210;

/** En una cueva no hay abedules: los carámbanos ya creados pasan a colgar de la roca del techo. */
export function hangFromRoof(scene: Phaser.Scene): void {
  for (const tree of scene.children.list.filter((o): o is Phaser.GameObjects.Image => o.name === TREE)) {
    const h = tree.y + 8;
    bakeShared(scene, 'techo', { x: -ROOF_W / 2, y: 0, width: ROOF_W, height: h }, (g) => {
      const poly = (color: number, points: readonly (readonly [number, number])[]): void => {
        g.fillStyle(color).fillPoints(points.map(([x, y]) => ({ x: x * ROOF_W, y: y * h })) as Phaser.Math.Vector2[], true);
      };
      poly(ROOF, [[-0.5, 0], [0.5, 0], [0.38, 0.3], [0.3, 0.62], [0.16, 0.96], [-0.14, 0.96], [-0.24, 0.7], [-0.4, 0.42]]);
      poly(ROOF_LIGHT, [[-0.5, 0], [-0.2, 0], [-0.16, 0.5], [-0.05, 0.96], [-0.14, 0.96], [-0.24, 0.7], [-0.4, 0.42]]);
      poly(ROOF_DARK, [[0.28, 0], [0.5, 0], [0.38, 0.3], [0.3, 0.62], [0.16, 0.96], [0.1, 0.96], [0.22, 0.5]]);
      g.fillStyle(SNOW).fillEllipse(0, h - 9, ROOF_W * 0.34, 14);
    })
      .setPosition(tree.x, 0)
      .setDepth(tree.depth);
    tree.destroy();
  }
}

const icicleLook: MotionLook = {
  shadow: true,
  warnSfx: 'prehistoria-crujido',
  art(scene, spawn, groundY, depth) {
    // La base del carámbano queda metida en la nieve de la rama.
    const top = groundY - ICICLE_UP - ICICLE_H;
    drawTree(scene, groundY - top - 10)
      .setName(TREE)
      .setPosition(spawn.x, top + 10)
      .setScale(spawn.phase < 0.5 ? 1 : -1, 1)
      .setDepth(depth - 2);
    const ice = scene.add.image(0, 0, 'prehistoria-carambano').setOrigin(0.5, 0).setDisplaySize(ICICLE_W, ICICLE_H).setDepth(depth);
    const { scaleX, scaleY } = ice;
    const flake = bakeShape(scene, 12, 12, (g) => g.fillStyle(SNOW).fillCircle(6, 6, 6));
    const shard = bakeShape(scene, 20, 26, (g) => {
      g.fillStyle(ICE).fillTriangle(0, 4, 20, 0, 11, 26);
      g.fillStyle(ICE_LIGHT).fillTriangle(0, 4, 10, 2, 11, 26);
    });
    const dust = Array.from({ length: DUST }, () => scene.add.image(0, 0, flake).setDepth(depth).setVisible(false));
    const shards = Array.from({ length: SHARDS }, () => scene.add.image(0, 0, shard).setDepth(depth).setVisible(false));
    let last = '';
    let brokenAt = -Infinity;
    let jolt = 0;
    return {
      draw(s, _part, baseY, timeMs) {
        if (last === 'strike' && s.pose === 'recover') {
          brokenAt = timeMs;
          warn(scene, s.x, 'prehistoria-rotura', 0);
        }
        last = s.pose;
        const broken = s.pose === 'recover' && s.up === 0;
        const grown = s.pose === 'recover' ? 0.12 + 0.88 * smooth(s.progress) : 1;
        const shake = s.pose === 'warn' ? Math.sin(timeMs / 17) * (1.5 + 2.5 * s.progress) : jolt;
        ice.setVisible(!broken).setPosition(s.x + shake, baseY - ICICLE_H).setScale(scaleX * grown, scaleY * grown);
        // Polvo de nieve mientras tiembla: cada copo cae y vuelve a empezar.
        for (let k = 0; k < DUST; k++) {
          const u = (s.progress * 2 + k / DUST) % 1;
          dust[k]!.setVisible(s.pose === 'warn').setPosition(s.x + (k - (DUST - 1) / 2) * 13, top + 10 + u * 190).setAlpha(1 - u);
        }
        const u = (timeMs - brokenAt) / SHATTER_MS;
        const flying = u >= 0 && u < 1;
        for (let k = 0; k < SHARDS; k++) {
          const side = k - (SHARDS - 1) / 2;
          shards[k]!.setVisible(flying);
          if (flying) shards[k]!.setPosition(s.x + side * 26 * u, groundY - 12 - Math.sin(Math.PI * u) * (34 + (k % 3) * 16)).setAngle(side * 150 * u).setAlpha(1 - u * u);
        }
      },
      gesture() {
        scene.tweens.addCounter({ from: 0, to: 1, duration: 160, onUpdate: (tw) => (jolt = Math.sin((tw.getValue() ?? 0) * Math.PI * 4) * 4), onComplete: () => (jolt = 0) });
      },
    };
  },
};

// --- Murciélagos -------------------------------------------------------------------------------

const BAT_SCALE = 0.56;
const FLAP_HZ = 3.2;

const batLook: MotionLook = {
  shadow: true,
  art(scene, spawn, _groundY, depth) {
    const bats = Array.from({ length: spawn.of }, () => {
      const wing = (side: 1 | -1): Phaser.GameObjects.Image =>
        scene.add
          .image(side * 6 * BAT_SCALE, -2 * BAT_SCALE, 'prehistoria-murcielago-ala')
          .setOrigin(side > 0 ? 6 / 96 : 90 / 96, 44 / 72)
          .setDisplaySize(96 * BAT_SCALE, 72 * BAT_SCALE)
          .setFlipX(side < 0);
      const left = wing(-1);
      const right = wing(1);
      const body = scene.add.image(0, 0, 'prehistoria-murcielago').setOrigin(0.5, 38 / 72).setDisplaySize(36 * BAT_SCALE * 1.15, 72 * BAT_SCALE * 1.15);
      return { left, right, scaleY: left.scaleY, all: scene.add.container(0, 0, [left, right, body]).setDepth(depth) };
    });
    return {
      draw(s, part, baseY, timeMs) {
        const bat = bats[part]!;
        const flap = Math.sin((timeMs / 1000) * FLAP_HZ * 2 * Math.PI + part * 1.7);
        const open = 0.72 + 0.38 * flap;
        bat.left.setScale(bat.left.scaleX, bat.scaleY * open);
        bat.right.setScale(bat.right.scaleX, bat.scaleY * open);
        bat.all.setPosition(s.x, baseY - CAVE_BAT.box.h / 2 - flap * 2).setAngle(s.facing * 6);
      },
      gesture: () => pop(scene, bats.map((b) => b.all)),
    };
  },
};

// --- Dientes de sable --------------------------------------------------------------------------

const CAT = { w: 330, h: 190, feet: 180, middle: 165, scale: 0.62 };
/** Cuello: la cabeza gira en él. */
const NECK = { x: 238, y: 74 };
const HEAD = { x: 214, y: 24, w: 104, h: 90 };
/** Lo que baja la cabeza al olfatear, en grados, y su vaivén. */
const SNIFF = 42;
const SNIFF_DOWN = 13;
const STEP_HZ = 1.5;

const catLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const k = CAT.scale;
    const body = scene.add.image(-CAT.middle * k, -CAT.feet * k, 'prehistoria-smilodon').setOrigin(0, 0).setDisplaySize(CAT.w * k, CAT.h * k);
    const head = scene.add
      .image((NECK.x - CAT.middle) * k, (NECK.y - CAT.feet) * k, 'prehistoria-smilodon-cabeza')
      .setOrigin((NECK.x - HEAD.x) / HEAD.w, (NECK.y - HEAD.y) / HEAD.h)
      .setDisplaySize(HEAD.w * k, HEAD.h * k);
    const cat = scene.add.container(0, 0, [body, head]).setDepth(depth);
    const neckY = head.y;
    let last = '';
    return {
      draw(s, _part, baseY, timeMs) {
        const sniffing = s.pose === 'stop';
        if (sniffing && last === 'move') warn(scene, s.x, 'prehistoria-olfateo', 0);
        last = s.pose;
        const step = sniffing ? 0 : Math.sin((timeMs / 1000) * STEP_HZ * 2 * Math.PI);
        // Baja la cabeza, olfatea y la levanta antes de echar a andar.
        const down = sniffing ? smooth(Math.min(1, s.progress / 0.18, (1 - s.progress) / 0.18)) : 0;
        head.y = neckY + down * SNIFF_DOWN;
        head.setAngle(down * (SNIFF + Math.sin(timeMs / 70) * 3) + step * 1.5);
        cat.setPosition(s.x, baseY + 3 - Math.abs(step) * 3).setAngle(step * 1.2);
        cat.scaleX = s.facing;
      },
      gesture() {
        scene.tweens.killTweensOf(cat);
        cat.scaleY = 1;
        scene.tweens.add({ targets: cat, scaleY: 1.07, duration: 100, yoyo: true });
      },
    };
  },
};

export const woollyRhino = motionView(WOOLLY_RHINO, rhinoLook);
export const raven = motionView(RAVEN, ravenLook);
export const icicle = motionView(ICICLE, icicleLook);
export const caveBat = motionView(CAVE_BAT, batLook);
export const sabertooth = motionView(SABERTOOTH, catLook);
