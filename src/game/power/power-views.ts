/** El objeto del poder del mundo sobre Rufo (`world-power.ts`): un dibujo por efecto, que se pliega y avisa al acabar. */

import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { bakeShared } from '../ui/bake';
import { WORLD_POWER_WARN_MS, type PowerClock, type PowerEffect, type WorldPower } from './world-power';

export const powerKey = (power: WorldPower): string => `power-${power.item}`;
/** Ancho con que se carga el dibujo, y su alto. */
export const POWER_ART = { width: 180, height: 180 } as const;

/** Lo que mira cada vista al colocarse. `side` es 1 mirando a la derecha. */
interface Pose {
  x: number;
  y: number;
  side: 1 | -1;
  time: number;
  airborne: boolean;
  /** El poder está actuando ahora (planea, vuela). */
  working: boolean;
}

interface EffectView {
  /** Ancho en px sobre Rufo y profundidad (Rufo está en 10). */
  width: number;
  depth: number;
  hidesLegs?: boolean;
  glow?: boolean;
  place(img: Phaser.GameObjects.Image, p: Pose, scale: number): void;
}

const VIEWS: Readonly<Record<PowerEffect, EffectView>> = {
  glide: {
    width: 128,
    depth: 9.5,
    place: (img, p, s) =>
      img.setPosition(p.x - p.side * 12 + Math.sin(p.time / 300) * 6, p.y - 150 - (p.working ? 14 : 0) + Math.sin(p.time / 220) * 4).setAngle(p.side * (p.working ? 14 : 24) + Math.sin(p.time / 260) * 5).setScale(s),
  },
  bubble: { width: 158, depth: 11.5, place: (img, p, s) => img.setPosition(p.x, p.y - 58).setScale(s * (1 + Math.sin(p.time / 210) * 0.025), s * (1 - Math.sin(p.time / 210) * 0.025)) },
  stomp: { width: 92, depth: 11.2, hidesLegs: true, place: (img, p, s) => img.setPosition(p.x, p.y - (p.airborne ? 16 : 20 + Math.abs(Math.sin(p.time / 90)) * (p.working ? 5 : 0))).setScale(s * p.side, s) },
  calm: { width: 74, depth: 11.2, glow: true, place: (img, p, s) => img.setPosition(p.x + p.side * 50, p.y - 66).setAngle(p.side * 14 + Math.sin(p.time / 120) * 2).setScale(s * (1 + Math.sin(p.time / 70) * 0.03), s) },
  fly: { width: 150, depth: 11.2, hidesLegs: true, place: (img, p, s) => img.setPosition(p.x, p.y - 20 + Math.sin(p.time / 160) * 2).setAngle(p.airborne ? -p.side * 5 : 0).setScale(s * (p.airborne ? 1 + Math.sin(p.time / 22) * 0.05 : 1), s) },
  drive: { width: 138, depth: 11.2, hidesLegs: true, place: (img, p, s) => img.setPosition(p.x, p.y - 42 + (p.airborne ? 0 : Math.sin(p.time / 45) * (p.working ? 2 : 0))).setAngle(p.airborne ? -p.side * 6 : 0).setScale(s * p.side, s) },
  tiles: { width: 66, depth: 9.5, place: (img, p, s) => img.setPosition(p.x - p.side * 62, p.y - 84 + Math.sin(p.time / 260) * 7).setAngle(Math.sin(p.time / 420) * 14).setScale(s * (p.working ? 1.15 : 1)) },
  // Tumbado bajo los pies: se ve casi de canto y, al rebotar, enseña la cara.
  bounce: { width: 118, depth: 11.2, place: (img, p, s) => img.setPosition(p.x, p.y - (p.airborne ? 0 : 9) + (p.airborne ? 6 : Math.sin(p.time / 90) * 1.5)).setAngle(p.airborne ? 0 : Math.sin(p.time / 140) * 3).setScale(s, s * (p.airborne ? 0.42 : 0.3)) },
  paint: { width: 92, depth: 11.2, place: (img, p, s) => img.setPosition(p.x + p.side * 46, p.y - 62 + Math.sin(p.time / 180) * 3).setAngle(p.side * (22 + Math.sin(p.time / 150) * 12)).setScale(s * p.side, s) },
  magnet: { width: 78, depth: 11.2, place: (img, p, s) => img.setPosition(p.x + p.side * 48, p.y - 84 + Math.sin(p.time / 240) * 5).setAngle(p.side * 12 + Math.sin(p.time / (p.working ? 40 : 300)) * (p.working ? 4 : 3)).setScale(s * (p.working ? 1.12 : 1)) },
  // Alrededor de la cintura, por detrás: las lunas pasan por él.
  orbit: { width: 190, depth: 7.8, place: (img, p, s) => img.setPosition(p.x, p.y - 58 + Math.sin(p.time / 260) * 3).setAngle(Math.sin(p.time / 520) * 5).setScale(s * (p.working ? 1.25 + Math.sin(p.time / 110) * 0.04 : 1)) },
  echo: { width: 58, depth: 11.2, place: (img, p, s) => img.setPosition(p.x - p.side * 46, p.y - 96 + Math.sin(p.time / 240) * 5).setAngle(Math.sin(p.time / 420) * 8).setScale(s * (1 + Math.sin(p.time / 190) * 0.05)) },
};

/** Plegado: pequeño y apagado, a la espalda. */
const FOLDED = { scale: 0.45, alpha: 0.55 };
const BLINK_MS = 130;

export class PowerView {
  private readonly view: EffectView;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow?: Phaser.GameObjects.Image;
  private readonly base: number;
  private folded = false;
  private readonly fold = { t: 0 };
  private readonly pose: Pose = { x: 0, y: 0, side: 1, time: 0, airborne: false, working: false };

  constructor(
    private readonly scene: Phaser.Scene,
    power: WorldPower,
  ) {
    this.view = VIEWS[power.effect];
    this.image = scene.add.image(0, 0, powerKey(power)).setDepth(this.view.depth).setVisible(false);
    this.base = this.view.width / this.image.width;
    if (this.view.glow) {
      this.glow = bakeShared(scene, 'power-glow', { x: -150, y: -150, width: 300, height: 300 }, (g) => {
        for (let r = 150; r > 0; r -= 15) g.fillStyle(0xffb45c, 0.045).fillCircle(0, 0, r);
      })
        .setDepth(8.5)
        .setVisible(false);
    }
  }

  /** Esconde las piernas de Rufo mientras se lleva puesto. */
  get hidesLegs(): boolean {
    return this.view.hidesLegs === true && this.image.visible && !this.folded;
  }

  start(): void {
    this.folded = false;
    this.fold.t = 0;
    this.image.setVisible(true).setAlpha(1);
    this.glow?.setVisible(true);
  }

  stop(): void {
    this.image.setVisible(false);
    this.glow?.setVisible(false);
  }

  /** Tras la física, con Rufo ya en su sitio. */
  place(fox: Phaser.GameObjects.Sprite, faceLeft: boolean, time: number, clock: PowerClock, airborne: boolean, working: boolean): void {
    if (!this.image.visible) return;
    if (clock.folded !== this.folded) {
      this.folded = clock.folded;
      audio.sfx(this.folded ? 'rustle' : 'float');
      this.scene.tweens.killTweensOf(this.fold);
      this.scene.tweens.add({ targets: this.fold, t: this.folded ? 1 : 0, duration: 220, ease: 'Sine.easeInOut' });
    }
    const { pose } = this;
    pose.x = fox.x;
    pose.y = fox.y;
    pose.side = faceLeft ? -1 : 1;
    pose.time = time;
    pose.airborne = airborne;
    pose.working = working;
    const { t } = this.fold;
    this.view.place(this.image, pose, this.base * (1 - t * (1 - FOLDED.scale)));
    if (t > 0) this.image.setPosition(this.image.x + (fox.x - pose.side * 44 - this.image.x) * t, this.image.y + (fox.y - 60 - this.image.y) * t);
    const ending = clock.left < WORLD_POWER_WARN_MS && !clock.folded && Math.floor(time / BLINK_MS) % 2 === 0;
    this.image.setAlpha(ending ? 0.35 : 1 - t * (1 - FOLDED.alpha));
    this.glow?.setPosition(this.image.x, this.image.y - 20).setAlpha(ending ? 0.5 : 1);
  }
}
