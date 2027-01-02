import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { medalTexture } from '../castle/castle';
import { COLORS, GAME_H, MAX_W } from '../config';
import { buyDenItem, DEN_SLOTS, denItems, denPrice, NOTHING, placeItem, type DenSlot } from '../den/den';
import { paintWall, WALL_H, wallSwatch } from '../den/wall-art';
import { FRIEND_TEXTURE, foundFriends, friendFile, friendKey } from '../friends/friends';
import { saveActive } from '../profile/active';
import { session } from '../state';
import { bakeShared } from '../ui/bake';
import { drawFox, ticklish } from '../ui/characters';
import { digits, fitImage, RoundButton } from '../ui/round-button';
import { loadSceneSvgs } from '../ui/scene-assets';
import { enter, goTo, onResize } from '../ui/transition';
import { bump, cookieCounter, type CookieCounter } from '../ui/widgets';
import { WORLDS } from '../worlds/registry';

type Piece = Exclude<DenSlot, 'wall'>;
/** Sitio de cada mueble: `x` en anchos de pantalla, `y` de su base y tamaño en px. */
const PLACES: Readonly<Record<Piece, { x: number; y: number; w: number; h: number }>> = {
  lamp: { x: 0.35, y: 552, w: 116, h: 186 },
  plant: { x: 0.9, y: 566, w: 150, h: 200 },
  bed: { x: 0.16, y: 604, w: 290, h: 169 },
  rug: { x: 0.56, y: 690, w: 390, h: 117 },
  toy: { x: 0.77, y: 604, w: 130, h: 119 },
};
const PIECES = DEN_SLOTS.filter((s): s is Piece => s !== 'wall');
/** Sitios de los amigos, repartidos por el suelo; cuando hay más, cambian en cada visita. */
const FRIEND_SPOTS = [[0.27, 672], [0.84, 684], [0.07, 690], [0.4, 622], [0.68, 612], [0.95, 640], [0.17, 700], [0.74, 704]] as const;
const FRIEND_SIZE = 104;
const FOX = { x: 0.56, y: 664, size: 230 } as const;

const TRAY = { y: 138, h: 186, cell: 128, gap: 12, pad: 20, buy: 204, done: 96 } as const;
const OWNED_BG = 0xe1f2ff;
const READY_BG = 0xfff1c9;
const LOCKED_BG = 0xece7f7;
const TRAY_SHADOW = 0xd9cfe0;

const pieceKey = (slot: Piece, id: string): string => `den-${slot}-${id}`;

/**
 * La madriguera de Rufo: sus muebles, sus amigos y sus medallas. Tocar un hueco abre sus muebles; como en la
 * tienda, lo que no se tiene se prueba y se compra con su botón.
 */
export class DenScene extends Phaser.Scene {
  private friends: ReturnType<typeof foundFriends> = [];
  /** Hueco abierto y mueble que se prueba en él, sin comprar. */
  private slot?: DenSlot;
  private trying?: string;
  private counter!: CookieCounter;
  private fox!: Phaser.GameObjects.Container;

  constructor() {
    super('Den');
  }

  init(): void {
    this.slot = undefined;
    this.trying = undefined;
    this.friends = Phaser.Utils.Array.Shuffle(foundFriends(session, WORLDS)).slice(0, FRIEND_SPOTS.length);
  }

  preload(): void {
    loadSceneSvgs(this, [
      ...PIECES.flatMap((slot) =>
        denItems(slot)
          .filter((id) => id !== NOTHING)
          .map((id) => ({ key: pieceKey(slot, id), file: `den/${slot}-${id}`, width: PLACES[slot].w, height: PLACES[slot].h })),
      ),
      ...this.friends.map(({ world, friend }) => ({ key: friendKey(world, friend), file: friendFile(world, friend), width: FRIEND_TEXTURE })),
    ]);
  }

  create(): void {
    enter(this);
    audio.playMusic('map');
    this.build(this.scale.width);
    onResize(this, () => this.rebuild());
  }

  private rebuild(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.build(this.scale.width);
  }

  /** Lo que se ve en un hueco: lo que se prueba o lo colocado. */
  private shown(slot: DenSlot): string {
    return this.slot === slot && this.trying !== undefined ? this.trying : session.den.placed[slot];
  }

  private build(width: number): void {
    const wall = this.add.image(0, 0, paintWall(this, this.shown('wall'))).setOrigin(0, 0);
    wall.setInteractive().on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.open(undefined));
    bakeShared(this, 'den-floor', { x: 0, y: 0, width: MAX_W, height: GAME_H - WALL_H }, (g) => {
      g.fillStyle(0xc98a58).fillRect(0, 0, MAX_W, GAME_H - WALL_H);
      g.fillStyle(0xb87a4a).fillRect(0, 0, MAX_W, 12);
      g.fillStyle(0xd69a68);
      for (let y = 44, r = 0; y < GAME_H - WALL_H; y += 52, r++) for (let x = r % 2 ? 90 : 0; x < MAX_W; x += 260) g.fillRoundedRect(x, y, 170, 7, 3.5);
    })
      .setY(WALL_H)
      .setInteractive()
      .on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.open(undefined));

    this.buildMedals(width);
    for (const slot of PIECES) this.buildPiece(slot, width);

    this.fox = drawFox(this, width * FOX.x, FOX.y, 'idle', session.outfit, FOX.size).setDepth(FOX.y);
    this.tweens.add({ targets: this.fox, scaleY: 1.025, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    ticklish(this, this.fox, FOX.size);
    this.friends.forEach((f, i) => this.buildFriend(friendKey(f.world, f.friend), i, width));
    this.buildHud(width);
    if (this.slot) this.buildTray(this.slot, width);
  }

  private buildHud(width: number): void {
    const top = 2000;
    new RoundButton(this, 32 + 48, 76, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadow,
      icon: 'icon-arrow-left',
      iconSize: 50,
      onTap: () => goTo(this, 'Map'),
    }).setDepth(top);
    this.counter = cookieCounter(this, 0, 76, session.cookies);
    this.counter.container.setX(width - 32 - this.counter.width / 2).setDepth(top);
    // La pared se cambia con su propio botón: tocarla solo cierra los muebles.
    const swatch = wallSwatch(this, this.shown('wall'), 62);
    new RoundButton(this, 32 + 48 + 112, 76, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadow,
      border: this.slot === 'wall' ? { width: 6, color: COLORS.coral } : undefined,
      onTap: () => this.open(this.slot === 'wall' ? undefined : 'wall'),
    })
      .addContent(swatch)
      .setDepth(top);
  }

  /** Medallas de los castillos, colgadas de una cuerda. */
  private buildMedals(width: number): void {
    const won = WORLDS.filter((w) => session.worlds.get(w.id)?.medal);
    if (won.length === 0) return;
    const gap = Math.min(104, (width * 0.5) / won.length);
    const span = gap * (won.length - 1) + 130;
    const cx = width / 2;
    const y = 214;
    const sag = (dx: number): number => 26 * (1 - (dx / (span / 2)) ** 2);
    bakeShared(this, `den-rope-${span}`, { x: -span / 2 - 12, y: -12, width: span + 24, height: 60 }, (g) => {
      g.lineStyle(6, 0x8a5a34).beginPath().moveTo(-span / 2, 0);
      for (let dx = -span / 2; dx <= span / 2; dx += 8) g.lineTo(dx, sag(dx));
      g.strokePath();
      g.fillStyle(0xffd23f).fillCircle(-span / 2, 0, 9).fillCircle(span / 2, 0, 9);
    }).setPosition(cx, y);
    won.forEach((w, i) => {
      const x = cx + (i - (won.length - 1) / 2) * gap;
      const medal = fitImage(this.add.image(x, y + sag(x - cx) - 4, medalTexture(w.castle, true)), 96).setOrigin(0.5, 0);
      medal.setInteractive().on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        audio.sfx('star', { index: i % 3 });
        this.tweens.killTweensOf(medal);
        this.tweens.add({ targets: medal, angle: { from: -14, to: 14 }, duration: 160, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: () => medal.setAngle(0) });
      });
    });
  }

  private buildPiece(slot: Piece, width: number): void {
    const { x, y, w, h } = PLACES[slot];
    const id = this.shown(slot);
    const px = width * x;
    const depth = slot === 'rug' ? 0 : y;
    if (id === NOTHING) {
      // Hueco libre: un círculo con un «+» que late.
      const mark = bakeShared(this, 'den-free', { x: -42, y: -42, width: 84, height: 84 }, (g) => {
        g.fillStyle(COLORS.white, 0.75).fillCircle(0, 0, 40);
        g.fillStyle(COLORS.purple, 0.8).fillRoundedRect(-17, -4.5, 34, 9, 4.5).fillRoundedRect(-4.5, -17, 9, 34, 4.5);
      })
        // El de la alfombra, al lado de Rufo, que la taparía.
        .setPosition(slot === 'rug' ? px - 150 : px, y - Math.min(h, 120) / 2)
        .setDepth(depth);
      this.tweens.add({ targets: mark, scale: 1.12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else {
      this.add.image(px, y, pieceKey(slot, id)).setOrigin(0.5, 1).setDepth(depth);
    }
    const zone = this.add.zone(px, y - h / 2, Math.max(120, w), Math.max(110, h)).setDepth(depth);
    zone.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.open(slot));
  }

  private buildFriend(key: string, i: number, width: number): void {
    const [fx, y] = FRIEND_SPOTS[i]!;
    const img = fitImage(this.add.image(width * fx, y, key), FRIEND_SIZE).setOrigin(0.5, 1).setDepth(y).setFlipX(fx > FOX.x);
    let busy = false;
    const hop = (height: number, repeat: number): void => {
      if (busy) return;
      busy = true;
      this.tweens.add({ targets: img, y: y - height, duration: 190, yoyo: true, repeat, ease: 'Quad.easeOut', onComplete: () => (busy = false) });
    };
    img.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
      audio.sfx('glyph', { index: i % 5 });
      audio.sfx('jump');
      hop(56, 1);
    });
    // Vida propia: un saltito de vez en cuando, cada uno a su ritmo.
    const own = this.tweens.addCounter({ from: 0, to: 1, duration: 2600 + i * 430, repeat: -1, onRepeat: () => hop(12, 0) });
    img.once(Phaser.GameObjects.Events.DESTROY, () => own.remove());
  }

  /** Abre los muebles de un hueco, o los cierra. Lo que se probaba sin comprar se quita. */
  private open(slot: DenSlot | undefined): void {
    if (slot === undefined && this.slot === undefined) return;
    audio.sfx('tap');
    this.slot = slot;
    this.trying = undefined;
    this.rebuild();
  }

  /** Muebles del hueco abierto, arriba, para que lo que se prueba se vea en su sitio. */
  private buildTray(slot: DenSlot, width: number): void {
    const items = denItems(slot);
    const w = TRAY.pad * 2 + items.length * (TRAY.cell + TRAY.gap) + TRAY.buy + TRAY.gap + TRAY.done;
    const left = (width - w) / 2;
    const cy = TRAY.y + TRAY.h / 2;
    const tray = this.add.container(0, 0).setDepth(3000);
    const plate = bakeShared(this, `den-tray-${w}`, { x: 0, y: 0, width: w, height: TRAY.h + 8 }, (g) => {
      g.fillStyle(TRAY_SHADOW).fillRoundedRect(0, 8, w, TRAY.h, 40);
      g.fillStyle(COLORS.white).fillRoundedRect(0, 0, w, TRAY.h, 40);
    });
    tray.add(plate.setPosition(left, TRAY.y).setInteractive());

    items.forEach((id, i) => {
      const owned = session.den.owned[slot].has(id);
      const ready = session.cookies >= denPrice(slot, id);
      const cell = new RoundButton(this, left + TRAY.pad + TRAY.cell / 2 + i * (TRAY.cell + TRAY.gap), cy, {
        width: TRAY.cell,
        height: 146,
        radius: 28,
        color: owned ? OWNED_BG : ready ? READY_BG : LOCKED_BG,
        shadowColor: TRAY_SHADOW,
        shadowDepth: 6,
        border: this.trying === id ? { width: 6, color: COLORS.yellow } : session.den.placed[slot] === id ? { width: 6, color: COLORS.grass } : undefined,
        onTap: () => this.choose(slot, id),
      });
      const icon = slot === 'wall' ? wallSwatch(this, id, 84) : fitImage(this.add.image(0, 0, id === NOTHING ? 'icon-no-hat' : pieceKey(slot, id)), id === NOTHING ? 64 : 98);
      icon.y = owned ? 0 : -20;
      cell.addContent(icon);
      if (!owned) cell.addContent(fitImage(this.add.image(-22, 50, 'cookie'), 32), digits(this, 18, 51, String(denPrice(slot, id)), 32));
      tray.add(cell);
    });

    const buyX = left + w - TRAY.pad - TRAY.done - TRAY.gap - TRAY.buy / 2;
    if (this.trying !== undefined) tray.add(this.buyButton(slot, this.trying, buyX, cy));
    tray.add(
      new RoundButton(this, left + w - TRAY.pad - TRAY.done / 2, cy, {
        width: TRAY.done,
        color: COLORS.coral,
        shadowColor: COLORS.coralDark,
        icon: 'icon-check-white',
        iconSize: 54,
        onTap: () => this.open(undefined),
      }),
    );
  }

  private buyButton(slot: DenSlot, id: string, x: number, y: number): RoundButton {
    const ready = session.cookies >= denPrice(slot, id);
    const btn: RoundButton = new RoundButton(this, x, y, {
      width: TRAY.buy,
      height: 100,
      radius: 50,
      color: ready ? COLORS.yellow : LOCKED_BG,
      shadowColor: ready ? COLORS.yellowDark : TRAY_SHADOW,
      onTap: () => (ready ? this.buy(slot, id) : btn.shake()),
    });
    btn.addContent(fitImage(this.add.image(-42, 0, 'cookie'), 62), digits(this, 36, 2, String(denPrice(slot, id)), 54));
    if (ready) this.tweens.add({ targets: btn, scale: 1.05, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return btn;
  }

  /** Lo conseguido se coloca al instante; lo demás solo se prueba. */
  private choose(slot: DenSlot, id: string): void {
    if (placeItem(session.den, slot, id)) {
      this.trying = undefined;
      saveActive();
    } else {
      this.trying = id;
    }
    this.rebuild();
  }

  /** La compra se guarda antes de celebrarla. */
  private buy(slot: DenSlot, id: string): void {
    if (!buyDenItem(session, slot, id)) return;
    saveActive();
    this.trying = undefined;
    this.rebuild();
    audio.sfx('prize');
    bump(this, this.counter.container);
    const { width } = this.scale;
    const at = slot === 'wall' ? { x: width / 2, y: 380 } : { x: width * PLACES[slot].x, y: PLACES[slot].y - PLACES[slot].h / 2 };
    const colors = [COLORS.yellow, COLORS.coral, COLORS.grass, COLORS.white];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const s = this.add.image(at.x, at.y, 'sparkle').setTint(colors[i % colors.length]!).setDepth(2500);
      this.tweens.add({ targets: s, x: at.x + Math.cos(a) * 170, y: at.y + Math.sin(a) * 120, angle: 180, alpha: 0, scale: 1.8, duration: 800, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
    }
    this.tweens.add({ targets: this.fox, y: FOX.y - 34, duration: 210, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }
}
