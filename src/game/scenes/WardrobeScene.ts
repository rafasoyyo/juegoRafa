import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS, GAME_H, MAX_W } from '../config';
import { saveActive } from '../profile/active';
import { ITEMS, itemPrice, withItem, type ColorId, type ItemId, type Outfit, type Slot } from '../outfit';
import { buyItem, savedShare, session, wearItem } from '../state';
import { drawFox, itemTexture } from '../ui/characters';
import { furTexture } from '../ui/fox-colors';
import { digits, fitImage, RoundButton } from '../ui/round-button';
import { SHOP_GAP, shopGrid } from '../ui/shop-grid';
import { enter, goTo, onResize } from '../ui/transition';
import { cookieCounter, type CookieCounter } from '../ui/widgets';

const PANEL = { x: 28, y: 28, w: 400, h: 664, groundTop: 530 };
const COL_X = PANEL.x + PANEL.w + 32;
const SHADOW = 0xd9cfe0;
/** Fondo de la casilla según el gorro: conseguido, se puede comprar o faltan galletas (también su botón). */
const OWNED_BG = 0xe1f2ff;
const READY_BG = 0xfff1c9;
const LOCKED_BG = 0xece7f7;
/** Parte vacía y parte llena de la píldora del precio. */
const PILL_EMPTY = 0xffffff;
const PILL_FULL = COLORS.yellow;

const FOX_X = PANEL.x + PANEL.w / 2;
const FOX_Y = PANEL.y + PANEL.groundTop + 14;
const FOX_SIZE = 320;
/** Altura de la fila de volver y galletas, dentro del escaparate. */
const TOP_ROW_Y = PANEL.y + 18 + 48;

/** Compra: galletas que vuelan (como mucho), separación entre ellas, vuelo de cada una y celebración. */
const MAX_FLYING = 8;
const FLY_GAP_MS = 70;
const FLY_MS = 420;
const PARTY_MS = 1300;
/** Altura del zorro a la que llegan las galletas (0, los pies; 1, lo alto del dibujo). */
const FLY_TO: Readonly<Record<Slot, number>> = { hat: 0.72, glasses: 0.58, color: 0.4 };

/** Categorías de la tienda; las que aún no tienen `slot` tiemblan al tocarlas. */
const CATEGORIES: readonly { icon: string; slot?: Slot }[] = [
  { icon: 'hat-cap', slot: 'hat' },
  { icon: 'icon-glasses', slot: 'glasses' },
  { icon: 'icon-cape' },
  { icon: 'icon-colors', slot: 'color' },
];

/**
 * Mi personaje: escaparate del zorro y rejilla de complementos. Tocar uno que no se tiene solo se lo
 * prueba al zorro; se compra con el botón que sale a sus pies.
 */
export class WardrobeScene extends Phaser.Scene {
  /** Categoría abierta. */
  private slot: Slot = 'hat';
  /** Complemento de esa categoría, sin comprar, que se está probando el zorro; no se guarda. */
  private trying: ItemId | null = null;
  /** Durante la celebración de una compra no se atienden toques. */
  private celebrating = false;
  /** Página de la rejilla, si no caben todos. */
  private page = 0;
  private counter!: CookieCounter;

  constructor() {
    super('Wardrobe');
  }

  create(): void {
    this.slot = 'hat';
    this.trying = null;
    this.celebrating = false;
    this.input.enabled = true;
    this.page = this.pageOfWorn();
    enter(this);
    audio.playMusic('map');
    this.build(this.scale.width);
    onResize(this, (w) => this.rebuild(w));
  }

  private rebuild(width = this.scale.width, celebrating = false): void {
    this.tweens.killAll();
    // Si se gira la pantalla en plena celebración, se corta: la compra ya está guardada.
    this.time.removeAllEvents();
    this.celebrating = celebrating;
    this.input.enabled = !celebrating;
    this.children.removeAll(true);
    this.build(width);
  }

  private build(width: number): void {
    this.add.rectangle(0, 0, MAX_W, GAME_H, COLORS.lilacBg).setOrigin(0, 0);
    this.buildShowcase();
    this.buildCategories();
    this.buildGrid(width);

    new RoundButton(this, width - 28 - 110, GAME_H - 28 - 8 - 50, {
      width: 220,
      height: 100,
      radius: 50,
      color: COLORS.coral,
      shadowColor: COLORS.coralDark,
      icon: 'icon-check-white',
      iconSize: 60,
      onTap: () => goTo(this, 'Map'),
    });
  }

  /** Escaparate: volver y galletas arriba, el zorro y, si se prueba un gorro, el botón de comprarlo. */
  private buildShowcase(): void {
    this.add.image(PANEL.x, PANEL.y, 'showcase').setOrigin(0, 0);
    this.add.image(PANEL.x + 110, PANEL.y + 180, 'cloud').setScale(0.85);

    new RoundButton(this, PANEL.x + 18 + 48, TOP_ROW_Y, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadow,
      icon: 'icon-arrow-left',
      iconSize: 50,
      onTap: () => goTo(this, 'Map'),
    });
    this.counter = cookieCounter(this, 0, TOP_ROW_Y, session.cookies);
    this.counter.container.x = PANEL.x + PANEL.w - 18 - this.counter.width / 2;

    if (!this.celebrating) {
      const fox = drawFox(this, FOX_X, FOX_Y, 'idle', this.shownOutfit(), FOX_SIZE);
      this.tweens.add({ targets: fox, scaleY: 1.025, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (this.trying) this.buildBuyButton(this.trying);
  }

  /** Botón de comprar lo que se prueba: amarillo y latiendo si llega; si no, gris y a medio llenar. */
  private buildBuyButton(id: ItemId): void {
    const share = savedShare(session, this.slot, id);
    const ready = share >= 1;
    const w = 300;
    const h = 96;
    const btn = new RoundButton(this, FOX_X, PANEL.y + PANEL.h - 16 - 8 - h / 2, {
      width: w,
      height: h,
      radius: h / 2,
      color: ready ? COLORS.yellow : LOCKED_BG,
      shadowColor: ready ? COLORS.yellowDark : SHADOW,
      onTap: () => (ready ? this.buy(id) : btn.shake()),
    });
    if (!ready) btn.addContent(pill(this, 0, 0, w - 24, h - 24, share));
    btn.addContent(fitImage(this.add.image(-46, 0, 'cookie'), 62), digits(this, 36, 2, String(itemPrice(this.slot, id)), 56));
    if (ready) this.tweens.add({ targets: btn, scale: 1.05, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private buildCategories(): void {
    CATEGORIES.forEach(({ icon, slot }, i) => {
      const active = slot === this.slot;
      const btn = new RoundButton(this, COL_X + 48 + i * (96 + 16), PANEL.y + 48, {
        width: 96,
        height: 96,
        radius: 30,
        color: active ? 0xffe9e6 : COLORS.white,
        shadowColor: SHADOW,
        shadowDepth: 6,
        border: active ? { width: 5, color: COLORS.coral } : undefined,
        icon,
        iconSize: 58,
        onTap: () => (slot ? this.open(slot) : btn.shake()),
      });
      if (!slot) btn.face.setAlpha(0.45);
    });
  }

  private buildGrid(width: number): void {
    const slot = this.slot;
    const items = ITEMS[slot];
    const { cols, cellW, perPage, pages } = shopGrid(width - 28 - COL_X, items.length);
    const cellH = 170;
    const top = 164;
    this.page = Math.min(this.page, pages - 1);
    if (pages > 1) this.buildPageArrows(pages);

    items.slice(this.page * perPage, (this.page + 1) * perPage).forEach((id, i) => {
      const x = COL_X + cellW / 2 + (i % cols) * (cellW + SHOP_GAP);
      const y = top + cellH / 2 + Math.floor(i / cols) * (cellH + SHOP_GAP + 6);
      const owned = session.owned[slot].has(id);
      const worn = session.outfit[slot] === id;
      const share = savedShare(session, this.slot, id);
      const ready = share >= 1;

      const cell = new RoundButton(this, x, y, {
        width: cellW,
        height: cellH,
        radius: 34,
        color: owned ? OWNED_BG : ready ? READY_BG : LOCKED_BG,
        shadowColor: SHADOW,
        shadowDepth: 6,
        border: this.trying === id ? { width: 6, color: COLORS.yellow } : worn ? { width: 6, color: COLORS.grass } : undefined,
        onTap: () => this.choose(id),
      });

      const icon = this.add.image(0, owned ? 0 : -24, this.iconOf(id));
      fitImage(icon, id === 'none' ? 72 : 96);
      if (!ready) icon.setAlpha(0.45);
      cell.addContent(icon);

      if (worn) {
        const badge = this.add.circle(cellW / 2 - 12, -cellH / 2 + 12, 24, COLORS.grass);
        cell.addContent(badge, fitImage(this.add.image(badge.x, badge.y, 'icon-check-white'), 30));
      }
      if (!owned) {
        const py = cellH / 2 - 14 - 22;
        cell.addContent(pill(this, 0, py, 116, 44, share), fitImage(this.add.image(-24, py, 'cookie'), 30), digits(this, 16, py + 1, String(itemPrice(this.slot, id)), 30));
      }
    });
  }

  /** Dibujo de una casilla; en los colores, la cara de Rufo con ese pelaje. */
  private iconOf(id: ItemId): string {
    if (id === 'none') return 'icon-no-hat';
    if (this.slot === 'color') return furTexture(this, 'icon-fox-face', id as ColorId);
    return itemTexture(this.slot, id, 0);
  }

  /** Página en la que está lo que lleva puesto. */
  private pageOfWorn(): number {
    const items = ITEMS[this.slot];
    return Math.floor(items.indexOf(session.outfit[this.slot]) / shopGrid(this.scale.width - 28 - COL_X, items.length).perPage);
  }

  /** Lo que lleva el zorro del escaparate: lo suyo y lo que se prueba. */
  private shownOutfit(): Outfit {
    return this.trying ? withItem(session.outfit, this.slot, this.trying) : session.outfit;
  }

  private open(slot: Slot): void {
    this.slot = slot;
    this.trying = null;
    this.page = this.pageOfWorn();
    this.rebuild();
  }

  /** Flechas para pasar de página, bajo la rejilla; solo se ve la que lleva a algún sitio. */
  private buildPageArrows(pages: number): void {
    const arrow = (x: number, icon: string, step: number): void => {
      if (this.page + step < 0 || this.page + step >= pages) return;
      new RoundButton(this, x, GAME_H - 28 - 8 - 50, {
        width: 96,
        color: COLORS.white,
        shadowColor: SHADOW,
        icon,
        iconSize: 50,
        onTap: () => {
          this.page += step;
          this.rebuild();
        },
      });
    };
    arrow(COL_X + 48, 'icon-arrow-left', -1);
    arrow(COL_X + 48 + 112, 'icon-arrow-right', 1);
  }

  /** Lo conseguido se pone al instante; lo demás solo se prueba. */
  private choose(id: ItemId): void {
    if (wearItem(session, this.slot, id)) {
      this.trying = null;
      saveActive();
    } else {
      this.trying = id;
    }
    this.rebuild();
  }

  private buy(id: ItemId): void {
    const before = session.cookies;
    if (!buyItem(session, this.slot, id)) return;
    saveActive();
    this.trying = null;
    this.celebrate(before);
  }

  /** Las galletas vuelan del contador al complemento y el zorro lo celebra. La compra ya está guardada. */
  private celebrate(before: number): void {
    this.rebuild(this.scale.width, true);
    this.counter.setValue(before);
    const fox = drawFox(this, FOX_X, FOX_Y, 'idle', session.outfit, FOX_SIZE);

    const price = before - session.cookies;
    const flying = Math.min(MAX_FLYING, price);
    const from = { x: this.counter.container.x - this.counter.width / 2 + 51, y: TOP_ROW_Y };
    const to = { x: FOX_X, y: FOX_Y - FOX_SIZE * FLY_TO[this.slot] };
    for (let i = 0; i < flying; i++) {
      const cookie = fitImage(this.add.image(from.x, from.y, 'cookie'), 46).setVisible(false);
      this.tweens.add({
        targets: cookie,
        x: to.x,
        y: to.y,
        delay: i * FLY_GAP_MS,
        duration: FLY_MS,
        ease: 'Quad.easeIn',
        onStart: () => {
          cookie.setVisible(true);
          this.counter.setValue(before - Math.round((price * (i + 1)) / flying));
        },
        onComplete: () => cookie.destroy(),
      });
    }

    const landed = (flying - 1) * FLY_GAP_MS + FLY_MS;
    this.time.delayedCall(landed, () => {
      audio.sfx('prize');
      fox.destroy();
      const happy = drawFox(this, FOX_X, FOX_Y, 'celebrate', session.outfit, FOX_SIZE);
      this.tweens.add({ targets: happy, y: FOX_Y - 34, duration: 210, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
      this.sparkles(to.x, to.y);
    });
    this.time.delayedCall(landed + PARTY_MS, () => this.rebuild());
  }

  /** Destellos que salen del complemento en corro. */
  private sparkles(x: number, y: number): void {
    const colors = [COLORS.yellow, COLORS.coral, COLORS.grass, COLORS.white];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const s = this.add.image(x, y, 'sparkle').setTint(colors[i % colors.length]!);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * 170, y: y + Math.sin(a) * 130, angle: 180, alpha: 0, scale: 1.8, duration: 800, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
    }
  }
}

/** Píldora del precio, llena de amarillo hasta la parte `share` (0 a 1). (x, y) es su centro. */
function pill(scene: Phaser.Scene, x: number, y: number, w: number, h: number, share: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(PILL_EMPTY).fillRoundedRect(x - w / 2, y - h / 2, w, h, h / 2);
  // El relleno no baja de un círculo para que se vea desde la primera galleta.
  if (share > 0) g.fillStyle(PILL_FULL).fillRoundedRect(x - w / 2, y - h / 2, Math.max(h, w * share), h, h / 2);
  return g;
}
