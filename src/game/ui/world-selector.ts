import Phaser from 'phaser';
import { COLORS, GAME_H } from '../config';
import { buttonX, clampScroll, scrollToButton, SELECTOR, SELECTOR_DRAG_PX, selectorLayout, snapScroll, type SelectorLayout } from '../map/selector-layout';
import type { WorldAccess } from '../worlds/access';
import type { SelectorButton, WorldId } from '../worlds/types';
import { RoundButton } from './round-button';
import { fixToCamera } from './widgets';

/** Inercia al soltar: cuánto sigue la fila según la velocidad del dedo (ms) y lo que tarda en frenar. */
const GLIDE = 180;
const GLIDE_MS = 380;
const PANEL_H = SELECTOR.height + SELECTOR.pad * 2 + 8;
const CENTER_Y = GAME_H - 24 - PANEL_H / 2;

export interface SelectorEntry extends SelectorButton {
  /** Mundo del registro; sin él, un hueco de los que aún no existen. */
  id?: WorldId;
  active?: boolean;
  access: WorldAccess;
  /** Textura de la medalla del castillo, si la tiene. */
  medal?: string;
}

/**
 * Selector de mundos, fijo abajo en el mapa: un botón por mundo y, cuando no caben todos, una fila que se
 * desliza con el dedo. El gesto que empieza en él no mueve el mapa: `MapScene` se lo pasa con `press`.
 */
export class WorldSelector {
  readonly panel: Phaser.GameObjects.Graphics;
  readonly strip: Phaser.GameObjects.Container;
  private readonly layout: SelectorLayout;
  private readonly buttons: RoundButton[] = [];
  private readonly locks = new Map<WorldId, Phaser.GameObjects.GameObject[]>();
  private scroll = 0;
  private drag?: { startX: number; startScroll: number; moving: boolean };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly width: number,
    private readonly entries: readonly SelectorEntry[],
    open: (world: WorldId) => void,
  ) {
    this.layout = selectorLayout(entries.length, width);
    const { left, contentW, maxScroll } = this.layout;
    // Si se desliza, el panel sigue más allá de los dos bordes de la pantalla.
    const x = maxScroll > 0 ? -60 : left;
    const w = maxScroll > 0 ? width + 120 : contentW;
    this.panel = scene.add.graphics();
    this.panel.fillStyle(COLORS.shadow).fillRoundedRect(x, CENTER_Y - PANEL_H / 2 + 6, w, PANEL_H, 44);
    this.panel.fillStyle(COLORS.white).fillRoundedRect(x, CENTER_Y - PANEL_H / 2, w, PANEL_H, 44);
    entries.forEach((entry, i) => this.buttons.push(this.buildButton(entry, buttonX(this.layout, i), open)));
    this.strip = scene.add.container(left, 0, this.buttons);
    fixToCamera(this.panel);
    fixToCamera(this.strip);
    this.setScroll(scrollToButton(this.layout, Math.max(0, entries.findIndex((e) => e.active)), width));
  }

  get scrollable(): boolean {
    return this.layout.maxScroll > 0;
  }

  /** Empieza un gesto. `true` si ha caído en el selector y, por tanto, no es del mapa. */
  press(p: Phaser.Input.Pointer): boolean {
    const { left, contentW } = this.layout;
    if (Math.abs(p.y - CENTER_Y) > PANEL_H / 2 || p.x < left || p.x > left + contentW) return false;
    this.scene.tweens.killTweensOf(this);
    this.drag = { startX: p.x, startScroll: this.scroll, moving: false };
    return true;
  }

  move(p: Phaser.Input.Pointer): void {
    const drag = this.drag;
    if (!drag || !p.isDown || !this.scrollable) return;
    const dx = p.x - drag.startX;
    if (!drag.moving && Math.abs(dx) > SELECTOR_DRAG_PX) {
      drag.moving = true;
      // Al empezar a deslizar, ningún mundo se abre al soltar.
      for (const b of this.buttons) b.setPressed(false);
    }
    if (drag.moving) this.setScroll(drag.startScroll - dx);
  }

  release(p: Phaser.Input.Pointer): void {
    const moving = this.drag?.moving;
    this.drag = undefined;
    // Un dedo que se para antes de soltar no lanza la fila.
    const speed = this.scene.time.now - p.moveTime < 60 ? p.velocity.x : 0;
    if (!this.scrollable) return;
    const to = snapScroll(this.layout, moving ? this.scroll - (speed / 16) * GLIDE : this.scroll);
    if (Math.abs(to - this.scroll) > 1) this.glide(to, GLIDE_MS);
  }

  /** La primera vez, la fila se mueve un poco sola para enseñar que hay más mundos. */
  hint(): void {
    const to = this.scroll < this.layout.maxScroll ? this.scroll + 90 : this.scroll - 90;
    this.scene.tweens.add({ targets: this, offset: clampScroll(this.layout, to), duration: 420, delay: 700, yoyo: true, ease: 'Sine.easeInOut' });
  }

  /**
   * Hace saltar el candado de `worlds`, con la fila en el primero de ellos, y llama a `done`. Devuelve `false`
   * (sin hacer nada) si ninguno lo tiene.
   */
  unlock(worlds: readonly WorldId[], done: () => void): boolean {
    const opening = this.entries.flatMap((e, i) => (e.id && worlds.includes(e.id) && this.locks.has(e.id) ? [{ i, locks: this.locks.get(e.id)! }] : []));
    const first = opening[0];
    if (!first) return false;
    const to = scrollToButton(this.layout, first.i, this.width);
    const wait = Math.abs(to - this.scroll) > 1 ? GLIDE_MS : 0;
    if (wait > 0) this.glide(to, wait);
    for (const { i } of opening) this.scene.tweens.add({ targets: this.buttons[i]!.face, alpha: 1, duration: 400, delay: wait });
    this.scene.tweens.add({ targets: opening.flatMap((o) => o.locks), scale: 1.8, alpha: 0, angle: 25, duration: 600, delay: wait, ease: 'Back.easeIn', onComplete: done });
    return true;
  }

  /** Desplazamiento de la fila, para animarlo. */
  get offset(): number {
    return this.scroll;
  }
  set offset(x: number) {
    this.setScroll(x);
  }

  private glide(to: number, duration: number): void {
    this.scene.tweens.add({ targets: this, offset: to, duration, ease: 'Cubic.easeOut' });
  }

  private setScroll(x: number): void {
    this.scroll = clampScroll(this.layout, x);
    this.strip.x = this.layout.left - this.scroll;
    if (!this.scrollable) return;
    // Los que quedan fuera de la pantalla no se dibujan.
    this.buttons.forEach((b, i) => {
      const cx = buttonX(this.layout, i) - this.scroll;
      b.setVisible(cx > -SELECTOR.button && cx < this.width + SELECTOR.button);
    });
  }

  private buildButton(entry: SelectorEntry, x: number, open: (world: WorldId) => void): RoundButton {
    const { scene } = this;
    const bw = SELECTOR.button;
    const bh = SELECTOR.height;
    const btn: RoundButton = new RoundButton(scene, x, CENTER_Y - 4, {
      width: bw,
      height: bh,
      radius: 32,
      color: entry.color,
      shadowColor: entry.shadow,
      shadowDepth: 6,
      border: entry.active ? { width: 4, color: COLORS.coral } : undefined,
      label: entry.label,
      labelSize: 48,
      icon: entry.icon,
      iconSize: entry.iconSize,
      baked: true,
      onTap: () => {
        if (entry.active) return;
        if (entry.id && entry.access === 'open') open(entry.id);
        else btn.shake();
      },
    });
    if (entry.access !== 'open') btn.face.setAlpha(0.7);
    // La medalla del castillo del mundo, en la esquina de su botón.
    if (entry.medal) btn.add(scene.add.image(-bw / 2 + 14, -bh / 2 + 12, entry.medal).setDisplaySize(42, 42));
    if (entry.access === 'locked') {
      // Candado pequeño en la esquina: se abrirá más adelante.
      const lock = scene.add.circle(bw / 2 - 18, -bh / 2 + 18, 22, COLORS.white);
      const icon = scene.add.image(bw / 2 - 18, -bh / 2 + 17, 'icon-lock').setDisplaySize(28, 28);
      btn.add([lock, icon]);
      if (entry.id) this.locks.set(entry.id, [lock, icon]);
    }
    return btn;
  }
}
