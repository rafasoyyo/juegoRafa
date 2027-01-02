import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS, FONT, INK_CSS } from '../config';
import { hatFit, type ColorId, type ItemId, type Outfit, type Slot, type WornCapeId, type WornGlassesId, type WornHatId } from '../outfit';
import { STILL_CAPE, type CapeSway } from './cape-sway';
import { furTexture } from './fox-colors';
import { fitImage, RoundButton } from './round-button';

export type FoxPose = 'idle' | 'run' | 'jump' | 'celebrate';

/** Lado de la caja del dibujo del zorro (viewBox 120×120). */
export const FOX_UNITS = 120;
/** Tamaño a partir del cual se usan las texturas grandes. */
const LARGE_FROM = 180;

/**
 * Punto de la cabeza donde se apoya la base del gorro en cada pose, en unidades del zorro,
 * relativo al origen del zorro (centro de la base de los pies).
 */
export const HAT_OFFSETS: Readonly<Record<FoxPose, { x: number; y: number; angle: number }>> = {
  idle: { x: 0, y: -77, angle: 0 },
  // Mismo dibujo que `idle` sin pies y subido 10 unidades.
  run: { x: 0, y: -87, angle: 0 },
  jump: { x: 0, y: -77, angle: 0 },
  celebrate: { x: 0, y: -77, angle: -4 },
};

/** Textura de Rufo en una postura, con su pelaje, para un dibujo de `size` px. */
export function foxTexture(scene: Phaser.Scene, pose: FoxPose, size: number, color: ColorId): string {
  return furTexture(scene, size >= LARGE_FROM ? `fox-${pose}-l` : `fox-${pose}`, color);
}

/** Punto entre los ojos en cada pose, donde van las gafas (unidades y origen como en `HAT_OFFSETS`). */
const EYES_Y: Readonly<Record<FoxPose, number>> = { idle: -70, run: -80, jump: -70, celebrate: -72 };
/** Ancho de la caja de las gafas, en unidades del zorro. */
const GLASSES_UNITS = 64;
/** Cuello en cada postura, de donde cuelga la capa, y ancho de su caja, en unidades del zorro. */
const NECK_Y: Readonly<Record<FoxPose, number>> = { idle: -51, run: -61, jump: -51, celebrate: -51 };
const CAPE_UNITS = 96;

/** Casco de un mundo (`WorldDef.suit`): centro de la bola en cada postura y ancho de su caja, en unidades del zorro. */
const HELMET_Y: Readonly<Record<FoxPose, number>> = { idle: -78, run: -88, jump: -78, celebrate: -80 };
const HELMET_UNITS = 128;
/** Centro de la bola en el dibujo del casco, en fracciones. */
const HELMET_AT = { x: 0.5, y: 0.43 } as const;

/** Textura de un complemento (no «sin nada») para un zorro de `size` px. */
export function itemTexture(slot: Slot, id: Exclude<ItemId, 'none'>, size: number): string {
  return size >= LARGE_FROM ? `${slot}-${id}-l` : `${slot}-${id}`;
}

/**
 * Lo que lleva puesto un zorro, como imágenes aparte que lo siguen con `place`. Lo que no lleva no crea
 * nada. Los cambios de aspecto (alfa, tinte, visible) van a todas a la vez.
 */
export class FoxWear {
  /** Por delante del zorro, de atrás adelante: las gafas, debajo del ala del gorro. */
  readonly front: Phaser.GameObjects.Image[] = [];
  /** Por detrás: la capa. */
  readonly behind: Phaser.GameObjects.Image[] = [];
  private readonly images: readonly Phaser.GameObjects.Image[];
  private readonly cape?: Phaser.GameObjects.Image;
  private readonly glasses?: Phaser.GameObjects.Image;
  private readonly helmet?: Phaser.GameObjects.Image;
  private readonly hat?: { img: Phaser.GameObjects.Image; id: WornHatId };

  constructor(scene: Phaser.Scene, outfit: Readonly<Outfit>, foxSize: number, helmet?: string) {
    const add = (list: Phaser.GameObjects.Image[], slot: Slot, id: WornHatId | WornGlassesId | WornCapeId): Phaser.GameObjects.Image => {
      const img = scene.add.image(0, 0, itemTexture(slot, id, foxSize));
      list.push(img);
      return img;
    };
    if (outfit.cape !== 'none') this.cape = add(this.behind, 'cape', outfit.cape).setOrigin(0.5, 0.05);
    if (outfit.glasses !== 'none') this.glasses = add(this.front, 'glasses', outfit.glasses);
    if (outfit.hat !== 'none') this.hat = { id: outfit.hat, img: add(this.front, 'hat', outfit.hat).setOrigin(0.5, hatFit(outfit.hat).base / 64) };
    // El casco, de cristal, por encima de todo.
    if (helmet) this.front.push((this.helmet = scene.add.image(0, 0, helmet).setOrigin(HELMET_AT.x, HELMET_AT.y)));
    this.images = [...this.behind, ...this.front];
  }

  /**
   * Coloca todo sobre el zorro copiando su posición, giro y escala. `fox` debe tener origen (0.5, 1), o más abajo si va montado.
   * `faceLeft` voltea el gorro (la visera mira hacia donde va). `sway` es el vaivén de la capa.
   */
  place(fox: Phaser.GameObjects.Image, pose: FoxPose, faceLeft = false, sway: Readonly<CapeSway> = STILL_CAPE): this {
    const ux = fox.displayWidth / FOX_UNITS;
    const uy = fox.displayHeight / FOX_UNITS;
    const dir = faceLeft ? -1 : 1;
    if (this.cape) {
      const k = CAPE_UNITS / this.cape.frame.width;
      pin(this.cape, fox, 0, NECK_Y[pose] * uy)
        .setRotation(fox.rotation + sway.angle)
        .setScale(ux * k * sway.width, uy * k * sway.length);
    }
    if (this.glasses) {
      const k = GLASSES_UNITS / this.glasses.frame.width;
      pin(this.glasses, fox, 0, EYES_Y[pose] * uy)
        .setScale(ux * k, uy * k)
        .setFlipX(faceLeft);
    }
    if (this.hat) {
      const { img, id } = this.hat;
      const fit = hatFit(id);
      const off = HAT_OFFSETS[pose];
      const k = 64 / img.frame.width;
      pin(img, fox, off.x * ux * dir, off.y * uy)
        .setRotation(fox.rotation + Phaser.Math.DegToRad(off.angle * dir))
        .setScale(fit.sx * ux * k, fit.sy * uy * k)
        .setFlipX(faceLeft);
    }
    if (this.helmet) {
      const k = HELMET_UNITS / this.helmet.frame.width;
      pin(this.helmet, fox, 0, HELMET_Y[pose] * uy)
        .setScale(ux * k, uy * k)
        .setFlipX(faceLeft);
    }
    return this;
  }

  setDepth(front: number, behind: number): this {
    for (const img of this.front) img.setDepth(front);
    for (const img of this.behind) img.setDepth(behind);
    return this;
  }

  setVisible(visible: boolean): this {
    for (const img of this.images) img.setVisible(visible);
    return this;
  }

  setAlpha(alpha: number): this {
    for (const img of this.images) img.setAlpha(alpha);
    return this;
  }

  setTint(color: number): this {
    for (const img of this.images) img.setTint(color);
    return this;
  }

  setTintMode(mode: Phaser.TintModes): this {
    for (const img of this.images) img.setTintMode(mode);
    return this;
  }

  clearTint(): this {
    for (const img of this.images) img.clearTint();
    return this;
  }
}

/** Pone `img` en el punto (`lx`, `ly`) del zorro, en px desde sus pies, girado con él. A caballo los pies van más altos que su punto de apoyo. */
function pin(img: Phaser.GameObjects.Image, fox: Phaser.GameObjects.Image, lx: number, ly: number): Phaser.GameObjects.Image {
  const cos = Math.cos(fox.rotation);
  const sin = Math.sin(fox.rotation);
  ly -= (fox.displayOriginY - fox.height) * fox.scaleY;
  return img.setPosition(fox.x + lx * cos - ly * sin, fox.y + lx * sin + ly * cos).setRotation(fox.rotation);
}

/**
 * Zorro estático con lo que lleva puesto, para el mapa, la celebración, la tienda y el inicio.
 * (x, y) es el centro de la base de los pies; `size` es el lado del dibujo en px.
 */
export function drawFox(scene: Phaser.Scene, x: number, y: number, pose: FoxPose, outfit: Readonly<Outfit>, size: number, helmet?: string): Phaser.GameObjects.Container {
  const fox = scene.add.image(0, 0, foxTexture(scene, pose, size, outfit.color)).setOrigin(0.5, 1);
  fox.setScale(size / fox.width);
  const wear = new FoxWear(scene, outfit, size, helmet).place(fox, pose);
  return scene.add.container(x, y, [...wear.behind, fox, ...wear.front]);
}

/** Caja de las gafas de Lalo dentro de su dibujo de 80×90. */
const GOGGLES = { x: 40, y: 38, w: 72 } as const;

/** Gafas de un mundo (`WorldDef.suit`) sobre la imagen de Lalo: van con él, también al volar, y se quitan con él. */
export function wearGoggles(scene: Phaser.Scene, lalo: Phaser.GameObjects.Image, texture: string): Phaser.GameObjects.Image {
  const image = scene.add.image(0, 0, texture);
  const fit = GOGGLES.w / 80 / image.width;
  const follow = (): void => {
    const [w, h] = [lalo.displayWidth, lalo.displayHeight];
    image
      .setPosition(lalo.x + (GOGGLES.x / 80 - lalo.originX) * w, lalo.y + (GOGGLES.y / 90 - lalo.originY) * h)
      .setScale(fit * w, (fit * w * lalo.scaleY) / lalo.scaleX)
      .setFlipX(lalo.flipX)
      .setDepth(lalo.depth)
      .setAlpha(lalo.alpha);
  };
  follow();
  const { POST_UPDATE, SHUTDOWN } = Phaser.Scenes.Events;
  const stop = (): void => void scene.events.off(POST_UPDATE, follow);
  scene.events.on(POST_UPDATE, follow).once(SHUTDOWN, stop);
  lalo.once(Phaser.GameObjects.Events.DESTROY, () => {
    stop();
    image.destroy();
  });
  return image;
}

/**
 * Lalo el búho con su botón de altavoz. Tocar a Lalo o el altavoz le hace saltar y parpadear.
 * El altavoz es el único control de silencio total del juego: normal o tachado según `audio.muted`.
 * (x, y) es la esquina superior izquierda.
 */
export function drawLalo(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: { question?: boolean; goggles?: string } = {},
): Phaser.GameObjects.Container {
  const lalo = scene.add.image(0, 0, 'lalo').setOrigin(0, 0);
  const container = scene.add.container(x, y);
  const goggles = opts.goggles ? wearGoggles(scene, lalo, opts.goggles) : undefined;

  let busy = false;
  const blink = (): void => {
    lalo.setTexture('lalo-blink');
    scene.time.delayedCall(160, () => lalo.setTexture('lalo'));
  };
  const react = (): void => {
    blink();
    if (busy) return;
    busy = true;
    scene.tweens.add({
      targets: lalo,
      y: -18,
      duration: 150,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        lalo.y = 0;
        busy = false;
      },
    });
  };

  const speakerKey = (): string => (audio.muted ? 'icon-speaker-off' : 'icon-speaker');
  const speakerIcon = fitImage(scene.add.image(0, 0, speakerKey()), 50);
  const speaker = new RoundButton(scene, lalo.width + 12 + 48, 50, {
    width: 96,
    color: COLORS.purpleSoft,
    shadowColor: 0xcabcf0,
    onTap: () => {
      audio.setMuted(!audio.muted);
      fitImage(speakerIcon.setTexture(speakerKey()), 50);
      react();
    },
  }).addContent(speakerIcon);
  lalo.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, react);
  container.add(goggles ? [lalo, goggles, speaker] : [lalo, speaker]);
  if (opts.question) {
    // «?» amarilla bajo Lalo: avisa de que se le puede tocar. Es un dibujo, no una palabra.
    const badge = scene.add.graphics();
    badge.fillStyle(COLORS.yellowDark).fillCircle(0, 3, 19).fillStyle(COLORS.yellow).fillCircle(0, 0, 19);
    const mark = scene.add
      .text(0, 1, '?', { fontFamily: FONT, fontStyle: '800', fontSize: '26px', color: INK_CSS, padding: { top: 4, bottom: 4 } })
      .setOrigin(0.5);
    container.add(scene.add.container(lalo.width / 2, lalo.height + 16, [badge, mark]));
  }

  // Parpadeo espontáneo de vez en cuando.
  scene.time.addEvent({ delay: 3800, loop: true, callback: blink });
  return container;
}

const TICKLE_MS = 95;

/**
 * Un zorro de `drawFox` que se ríe y se menea al hacerle cosquillas. `allow` dice si el toque cuenta (p. ej. no, al
 * arrastrar el mapa).
 */
export function ticklish(scene: Phaser.Scene, fox: Phaser.GameObjects.Container, size: number, allow: () => boolean = () => true): void {
  // Sin la franja de los pies: en el mapa, debajo está el botón del nivel.
  fox.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-size * 0.42, -size, size * 0.84, size * 0.9), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
  let busy = false;
  fox.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
    if (busy || !allow()) return;
    busy = true;
    audio.sfx('giggle');
    scene.tweens.add({
      targets: fox,
      angle: { from: -8, to: 8 },
      duration: TICKLE_MS,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        fox.setAngle(0);
        busy = false;
      },
    });
  });
}

const DANCE_MS = 760;
const DANCE_COLORS = [COLORS.yellow, 0xb48cf2, 0x8fd3ff, 0xff9ec4] as const;

/** Lalo (el de `drawLalo`) baila: salta meciéndose de lado a lado, con destellos. Dura menos que la celebración del acierto. */
export function danceLalo(scene: Phaser.Scene, lalo: Phaser.GameObjects.Container): void {
  const bird = lalo.list[0] as Phaser.GameObjects.Image;
  const dance = { t: 0 };
  scene.tweens.killTweensOf(bird);
  scene.tweens.add({
    targets: dance,
    t: 1,
    duration: DANCE_MS,
    onUpdate: () => {
      if (!bird.active) return;
      // Dos vaivenes con cuatro saltitos; gira sobre sus pies aunque su origen sea la esquina de arriba.
      const a = Phaser.Math.DegToRad(16) * Math.sin(dance.t * Math.PI * 4);
      const hop = 20 * Math.abs(Math.sin(dance.t * Math.PI * 4));
      const w = bird.width / 2;
      const h = bird.height;
      bird.setRotation(a).setPosition(w - (w * Math.cos(a) - h * Math.sin(a)), h - (w * Math.sin(a) + h * Math.cos(a)) - hop);
    },
    onComplete: () => bird.active && bird.setRotation(0).setPosition(0, 0),
  });
  const { x, y } = lalo;
  for (let i = 0; i < DANCE_COLORS.length; i++) {
    const note = scene.add.image(x + 12 + i * 22, y + 30, 'sparkle').setTint(DANCE_COLORS[i]!).setDepth(lalo.depth + 1).setScrollFactor(lalo.scrollFactorX, lalo.scrollFactorY).setAlpha(0);
    scene.tweens.add({ targets: note, y: y - 46 - (i % 2) * 18, alpha: { from: 1, to: 0 }, angle: 120, delay: i * 90, duration: 560, ease: 'Quad.easeOut', onComplete: () => note.destroy() });
  }
}
