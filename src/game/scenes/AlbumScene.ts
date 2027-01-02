import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS, GAME_H, MAX_W } from '../config';
import { FRIEND_TEXTURE, friendFile, friendKey, hasFriend } from '../friends/friends';
import { activeAge } from '../profile/active';
import { session } from '../state';
import { bakeGraphics } from '../ui/bake';
import { digits, fitImage, RoundButton } from '../ui/round-button';
import { loadSceneSvgs } from '../ui/scene-assets';
import { enter, goTo, onResize } from '../ui/transition';
import { worldAccess } from '../worlds/access';
import { DRAFTS_OPEN } from '../worlds/drafts';
import { shownWorld, WORLDS, worldDef } from '../worlds/registry';
import type { WorldDef, WorldId } from '../worlds/types';

const PAGE = { x: 32, y: 152, bottom: 24, pad: 26 } as const;
const ROWS = 2;
const TAB = 96;
const TAB_GAP = 14;
/** Siluetas y su hueco. */
const SHADE = 0xb7acc8;
const MISSING_BG = 0xefe6d6;
const FOUND_BG = 0xffffff;
const CELL_SHADOW = 0xe0cfae;

/** Álbum de amigos: una página por mundo que se puede abrir, con los encontrados en color y los demás en silueta. */
export class AlbumScene extends Phaser.Scene {
  private def!: WorldDef;

  constructor() {
    super('Album');
  }

  init(data: { world?: WorldId }): void {
    const asked = data?.world ? worldDef(data.world) : shownWorld();
    this.def = this.pages().find((w) => w.id === asked.id) ?? this.pages()[0]!;
  }

  private pages(): WorldDef[] {
    return WORLDS.filter((w) => w.friends && worldAccess(w, session, activeAge(), DRAFTS_OPEN) === 'open');
  }

  preload(): void {
    const { id, friends = [] } = this.def;
    loadSceneSvgs(this, friends.map((f) => ({ key: friendKey(id, f), file: friendFile(id, f), width: FRIEND_TEXTURE })));
  }

  create(): void {
    enter(this);
    audio.playMusic('map');
    this.build(this.scale.width);
    onResize(this, (width) => {
      this.tweens.killAll();
      this.children.removeAll(true);
      this.build(width);
    });
  }

  private build(width: number): void {
    this.add.rectangle(0, 0, MAX_W, GAME_H, COLORS.purpleSoft).setOrigin(0, 0);
    new RoundButton(this, 32 + 48, 76, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadowLilac,
      icon: 'icon-arrow-left',
      iconSize: 50,
      onTap: () => goTo(this, 'Map'),
    });
    this.buildTabs(width);
    this.buildPage(width);
  }

  /** Un botón por mundo, con el dibujo de su botón del mapa. Si no caben todos, los de alrededor del abierto. */
  private buildTabs(width: number): void {
    const pages = this.pages();
    const left = 32 + 96 + 24;
    const fits = Math.max(1, Math.floor((width - left - 32 + TAB_GAP) / (TAB + TAB_GAP)));
    const open = pages.indexOf(this.def);
    const first = Math.max(0, Math.min(open - Math.floor(fits / 2), pages.length - fits));
    const shown = pages.slice(first, first + fits);
    const total = shown.length * (TAB + TAB_GAP) - TAB_GAP;
    const start = Math.max(left, (width - total) / 2);
    shown.forEach((w, i) => {
      const active = w === this.def;
      const { color, shadow, label, icon, iconSize } = w.selector;
      new RoundButton(this, start + TAB / 2 + i * (TAB + TAB_GAP), active ? 84 : 76, {
        width: TAB,
        radius: 30,
        color,
        shadowColor: shadow,
        border: active ? { width: 7, color: COLORS.white } : undefined,
        label,
        labelSize: 42,
        icon,
        iconSize: iconSize && Math.min(iconSize, 70),
        onTap: () => {
          if (!active) this.scene.restart({ world: w.id });
        },
      }).setAlpha(active ? 1 : 0.8);
    });
  }

  private buildPage(width: number): void {
    const { id, friends = [] } = this.def;
    const w = width - 2 * PAGE.x;
    const h = GAME_H - PAGE.y - PAGE.bottom;
    const g = this.add.graphics();
    g.fillStyle(COLORS.purple).fillRoundedRect(PAGE.x - 10, PAGE.y - 6, w + 20, h + 18, 34);
    g.fillStyle(0xfff3d6).fillRoundedRect(PAGE.x, PAGE.y, w, h, 28);
    g.fillStyle(0xe6d3ab).fillRect(width / 2 - 2, PAGE.y + 12, 4, h - 24);
    bakeGraphics(this, g, { x: PAGE.x - 10, y: PAGE.y - 6, width: w + 20, height: h + 18 });

    const cols = Math.ceil(friends.length / ROWS);
    const cellW = (w - PAGE.pad * 2) / cols;
    const cellH = (h - PAGE.pad * 2) / ROWS;
    const plate = { w: Math.min(cellW - 14, 190), h: cellH - 16 };
    friends.forEach((friend, i) => {
      const x = PAGE.x + PAGE.pad + cellW * ((i % cols) + 0.5);
      const y = PAGE.y + PAGE.pad + cellH * (Math.floor(i / cols) + 0.5) - 3;
      const found = hasFriend(session, id, friend);
      const art = fitImage(this.add.image(0, plate.h * 0.25, friendKey(id, friend)), Math.min(plate.w - 14, 150)).setOrigin(0.5, 1);
      let hopping = false;
      const cell: RoundButton = new RoundButton(this, x, y, {
        width: plate.w,
        height: plate.h,
        radius: 26,
        color: found ? FOUND_BG : MISSING_BG,
        shadowColor: CELL_SHADOW,
        shadowDepth: 6,
        baked: true,
        sound: false,
        onTap: () => {
          if (!found) return cell.shake();
          if (hopping) return;
          hopping = true;
          audio.sfx('glyph', { index: i % 5 });
          audio.sfx('jump');
          const rest = art.y;
          this.tweens.add({ targets: art, y: rest - 38, duration: 190, yoyo: true, repeat: 1, ease: 'Quad.easeOut', onComplete: () => (hopping = false) });
        },
      });
      cell.addContent(art);
      if (!found) art.setTintMode(Phaser.TintModes.FILL).setTint(SHADE);
      const badge = this.add.circle(0, plate.h / 2 - 32, 23, found ? COLORS.grass : 0xddd0ba);
      cell.addContent(badge, digits(this, 0, badge.y + 1, String(i + 1), 30, found ? '#FFFFFF' : '#9A8C78'));
    });
  }
}
