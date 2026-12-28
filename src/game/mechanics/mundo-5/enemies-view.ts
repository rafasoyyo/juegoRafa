/**
 * Dibujo de los enemigos de Egipto (`enemies.ts`). El movimiento, las cajas y la sombra de los que vuelan los
 * pone `motionView`; aquí solo se mueven imágenes ya creadas.
 */

import type Phaser from 'phaser';
import { motionView, type MotionLook } from '../../enemies/motions/motion-view';
import { COBRA, DUST_DEVIL, NILE_CROC, NILE_KITE, PIED_KINGFISHER, SCARAB } from './enemies';

const TAU = Math.PI * 2;
const smooth = (u: number): number => u * u * (3 - 2 * u);

/** Trozo de un dibujo del boceto: `x`, `y`, `w` y `h` son su `viewBox`. */
interface Piece {
  readonly key: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Pone `piece` a escala `k`, con el punto (`px`, `py`) del boceto como eje, a su distancia del punto (`cx`, `cy`). */
function place(scene: Phaser.Scene, piece: Piece, k: number, px: number, py: number, cx = px, cy = py): Phaser.GameObjects.Image {
  return scene.add
    .image((px - cx) * k, (py - cy) * k, piece.key)
    .setOrigin((px - piece.x) / piece.w, (py - piece.y) / piece.h)
    .setDisplaySize(piece.w * k, piece.h * k);
}

/** Pequeño salto de tamaño al chocar con Rufo. */
function pop(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  scene.tweens.killTweensOf(target);
  target.scaleY = 1;
  scene.tweens.add({ targets: target, scaleY: 1.1, duration: 100, yoyo: true });
}

// --- Cría de cocodrilo -------------------------------------------------------------------------

const CROC: Piece = { key: 'egipto-cocodrilo', x: 0, y: 30, w: 280, h: 80 };
const CROC_K = 0.56;
const WADDLE_HZ = 1.3;

const crocLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const croc = scene.add.container(0, 0, [place(scene, CROC, CROC_K, 140, 101)]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const step = Math.sin((timeMs / 1000) * WADDLE_HZ * TAU);
        croc.setPosition(s.x, baseY + 2 - Math.abs(step) * 2).setAngle(step * 1.4);
        croc.scaleX = s.facing;
      },
      gesture: () => pop(scene, croc),
    };
  },
};

// --- Aves: martín pescador y milano ------------------------------------------------------------

interface Bird {
  readonly body: Piece;
  readonly near: Piece;
  readonly far: Piece;
  readonly k: number;
  /** Centro del cuerpo y hombro de cada ala, en el boceto. */
  readonly centre: readonly [number, number];
  readonly nearAt: readonly [number, number];
  readonly farAt: readonly [number, number];
}

const KINGFISHER: Bird = {
  body: { key: 'egipto-martin', x: 0, y: 32, w: 184, h: 78 },
  near: { key: 'egipto-martin-ala', x: 70, y: 0, w: 44, h: 90 },
  far: { key: 'egipto-martin-ala-lejos', x: 8, y: 4, w: 78, h: 86 },
  k: 0.56,
  centre: [96, 74],
  nearAt: [90, 80],
  farAt: [78, 80],
};

const KITE: Bird = {
  body: { key: 'egipto-milano', x: 4, y: 66, w: 184, h: 62 },
  near: { key: 'egipto-milano-ala', x: 102, y: 0, w: 54, h: 96 },
  far: { key: 'egipto-milano-ala-lejos', x: 8, y: 2, w: 90, h: 94 },
  k: 0.8,
  centre: [110, 94],
  nearAt: [118, 90],
  farAt: [94, 86],
};

/** Monta el ave y devuelve su contenedor y el aleteo: `lift` va de −1 (alas abajo) a 1 (arriba). */
function drawBird(scene: Phaser.Scene, bird: Bird, depth: number): { all: Phaser.GameObjects.Container; flap(lift: number): void } {
  const [cx, cy] = bird.centre;
  const far = place(scene, bird.far, bird.k, bird.farAt[0], bird.farAt[1], cx, cy);
  const body = place(scene, bird.body, bird.k, cx, cy);
  const near = place(scene, bird.near, bird.k, bird.nearAt[0], bird.nearAt[1], cx, cy);
  const nearY = near.scaleY;
  const farY = far.scaleY;
  const all = scene.add.container(0, 0, [far, body, near]).setDepth(depth);
  return {
    all,
    flap(lift) {
      const open = 0.55 + 0.45 * lift;
      near.scaleY = nearY * open;
      far.scaleY = farY * open;
    },
  };
}

const KINGFISHER_FLAP_HZ = 3;

const kingfisherLook: MotionLook = {
  shadow: true,
  art(scene, _spawn, _groundY, depth) {
    const { all, flap } = drawBird(scene, KINGFISHER, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const lift = Math.sin((timeMs / 1000) * KINGFISHER_FLAP_HZ * TAU);
        flap(lift);
        all.setPosition(s.x, baseY - PIED_KINGFISHER.box.h / 2 - lift * 3);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

const KITE_FLAP_HZ = 1.4;
/** Lo que inclina el cuerpo al bajar y al subir, en grados. */
const DIVE_TILT = 26;

const kiteLook: MotionLook = {
  shadow: true,
  warnSfx: 'egipto-silbido',
  art(scene, _spawn, _groundY, depth) {
    const { all, flap } = drawBird(scene, KITE, depth);
    return {
      draw(s, _part, baseY, timeMs) {
        // En lo alto aletea despacio; al bajar pliega las alas y las abre para remontar.
        const diving = s.pose === 'strike';
        flap(diving ? 0.2 + 0.8 * smooth(s.progress) : Math.sin((timeMs / 1000) * KITE_FLAP_HZ * (s.pose === 'warn' ? 2 : 1) * TAU) * 0.7);
        all.setPosition(s.x, baseY - NILE_KITE.box.h / 2);
        all.setAngle(diving ? s.facing * DIVE_TILT * Math.cos(Math.PI * s.progress) * Math.min(1, s.progress * 8, (1 - s.progress) * 8) : 0);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

// --- Escarabajo --------------------------------------------------------------------------------

const BEETLE: Piece = { key: 'egipto-escarabajo', x: 18, y: 22, w: 264, h: 116 };
const BALL: Piece = { key: 'egipto-bola', x: 162, y: 26, w: 100, h: 100 };
const SCARAB_K = 0.46;
/** Centro del conjunto y suelo, en el boceto. */
const SCARAB_X = 148;
const SCARAB_FEET = 127;

const scarabLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    // La bola gira; su sombra va en el dibujo del escarabajo, que no gira.
    const ball = place(scene, BALL, SCARAB_K, 212, 76, SCARAB_X, SCARAB_FEET);
    const beetle = place(scene, BEETLE, SCARAB_K, SCARAB_X, SCARAB_FEET);
    const all = scene.add.container(0, 0, [ball, beetle]).setDepth(depth);
    const radius = 50 * SCARAB_K;
    return {
      draw(s, _part, baseY, timeMs) {
        ball.setRotation((s.facing * s.x) / radius);
        beetle.setAngle(Math.sin(timeMs / 90) * 0.8);
        all.setPosition(s.x, baseY + 2);
        all.scaleX = s.facing;
      },
      gesture: () => pop(scene, all),
    };
  },
};

// --- Cobra -------------------------------------------------------------------------------------

const BASKET: Piece = { key: 'egipto-cesto', x: 8, y: 144, w: 144, h: 88 };
const SNAKE: Piece = { key: 'egipto-cobra', x: 40, y: 8, w: 82, h: 154 };
const COBRA_K = 0.62;
/** Suelo y boca del cesto, en el boceto. */
const BASKET_FEET = 221;
const BASKET_RIM = 162;

const cobraLook: MotionLook = {
  warnSfx: 'egipto-cesto',
  art(scene, _spawn, groundY, depth) {
    const basket = place(scene, BASKET, COBRA_K, 80, BASKET_FEET).setDepth(depth);
    const snake = place(scene, SNAKE, COBRA_K, 80, SNAKE.y).setDepth(depth);
    const { width: fw, height: fh } = snake.frame;
    const rim = groundY + 2 - (BASKET_FEET - BASKET_RIM) * COBRA_K;
    let jolt = 0;
    return {
      draw(s, _part, _baseY, timeMs) {
        // El cesto tiembla cada vez más antes de que asome.
        const shake = s.pose === 'warn' ? Math.sin(timeMs / 22) * (1.5 + 3 * s.progress) : jolt;
        basket.setPosition(s.x + shake, groundY + 2).setAngle(shake * 0.9);
        // Lo que aún está dentro se recorta por la boca del cesto.
        const shown = Math.min(1, Math.max(0, 1 + s.up / COBRA.box.h));
        snake.setVisible(shown > 0.02);
        if (!snake.visible) return;
        snake.setCrop(0, 0, fw, fh * shown);
        snake.setPosition(s.x + Math.sin(timeMs / 260) * 2, rim - SNAKE.h * COBRA_K * shown);
      },
      gesture() {
        scene.tweens.addCounter({ from: 0, to: 1, duration: 180, onUpdate: (tw) => (jolt = Math.sin((tw.getValue() ?? 0) * Math.PI * 4) * 4), onComplete: () => (jolt = 0) });
      },
    };
  },
};

// --- Remolino de arena -------------------------------------------------------------------------

const FUNNEL: Piece = { key: 'egipto-remolino', x: 8, y: 8, w: 144, h: 202 };
const STREAKS: Piece = { key: 'egipto-remolino-rayas', x: 0, y: 8, w: 160, h: 202 };
const DUST_K = 0.52;
const SPIN_HZ = 1.1;
/** Alto que le queda al pararse. */
const SHRUNK = 0.5;

const dustLook: MotionLook = {
  art(scene, _spawn, _groundY, depth) {
    const funnel = place(scene, FUNNEL, DUST_K, 80, 206);
    const streaks = place(scene, STREAKS, DUST_K, 80, 206);
    const wide = streaks.scaleX;
    const body = scene.add.container(0, 0, [funnel, streaks]);
    const all = scene.add.container(0, 0, [body]).setDepth(depth);
    return {
      draw(s, _part, baseY, timeMs) {
        const turn = (timeMs / 1000) * SPIN_HZ * TAU;
        // Las vetas pasan de un lado a otro: parece que gira.
        streaks.scaleX = wide * Math.cos(turn);
        const low = s.pose === 'stop' ? smooth(Math.min(1, s.progress / 0.15, (1 - s.progress) / 0.15)) : 0;
        body.setScale(1 + 0.12 * low, 1 - (1 - SHRUNK) * low).setAngle(s.pose === 'stop' ? 0 : s.facing * 3 + Math.sin(turn) * 2);
        all.setPosition(s.x, baseY + 3);
      },
      gesture: () => pop(scene, all),
    };
  },
};

export const nileCroc = motionView(NILE_CROC, crocLook);
export const piedKingfisher = motionView(PIED_KINGFISHER, kingfisherLook);
export const scarab = motionView(SCARAB, scarabLook);
export const cobra = motionView(COBRA, cobraLook);
export const dustDevil = motionView(DUST_DEVIL, dustLook);
export const nileKite = motionView(NILE_KITE, kiteLook);
