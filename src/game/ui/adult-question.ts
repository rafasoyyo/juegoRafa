import Phaser from 'phaser';
import { COLORS, FONT, INK_CSS } from '../config';
import { RoundButton } from './round-button';

const BOX = { w: 720, h: 380 };
const BUTTON = 120;

/** Pregunta de sí o no para el adulto, sobre un fondo atenuado. Tocar fuera es «no». Avisa una sola vez. */
export function askAdult(scene: Phaser.Scene, width: number, height: number, question: string, answer: (yes: boolean) => void): void {
  const cx = width / 2;
  const cy = height / 2;
  const root = scene.add.container(0, 0).setDepth(100);
  const close = (yes: boolean): void => {
    if (!root.active) return;
    root.destroy();
    answer(yes);
  };

  // Ningún toque llega a lo que hay debajo ni a la escena.
  type Down = (p: Phaser.Input.Pointer, x: number, y: number, event: Phaser.Types.Input.EventData) => void;
  const swallow = (then?: () => void): Down => (_p, _x, _y, event) => {
    event.stopPropagation();
    then?.();
  };
  const dim = scene.add.rectangle(0, 0, width, height, COLORS.ink, 0.55).setOrigin(0, 0).setInteractive();
  dim.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, swallow(() => close(false)));
  const box = scene.add.graphics();
  box.fillStyle(COLORS.white).fillRoundedRect(cx - BOX.w / 2, cy - BOX.h / 2, BOX.w, BOX.h, 36);
  const body = scene.add.rectangle(cx, cy, BOX.w, BOX.h, COLORS.white, 0).setInteractive();
  body.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, swallow());

  const tag = scene.add.graphics();
  tag.fillStyle(COLORS.purpleSoft).fillRoundedRect(cx - 125, cy - 158, 250, 46, 23);
  const text = (y: number, s: string, size: number, color: string): Phaser.GameObjects.Text =>
    scene.add
      .text(cx, y, s, { fontFamily: FONT, fontStyle: '800', fontSize: `${size}px`, color, align: 'center', wordWrap: { width: BOX.w - 80 }, padding: { top: 4, bottom: 4 } })
      .setOrigin(0.5);

  const no = new RoundButton(scene, cx - 110, cy + 96, { width: BUTTON, color: COLORS.purpleSoft, shadowColor: 0xcabcf0, onTap: () => close(false) });
  const cross = scene.add.graphics();
  cross.lineStyle(12, COLORS.purple).beginPath().moveTo(-22, -22).lineTo(22, 22).moveTo(22, -22).lineTo(-22, 22).strokePath();
  no.addContent(cross);
  const yes = new RoundButton(scene, cx + 110, cy + 96, {
    width: BUTTON,
    color: COLORS.grass,
    shadowColor: COLORS.grassDark,
    icon: 'icon-check-white',
    iconSize: 64,
    onTap: () => close(true),
  });
  root.add([dim, box, body, tag, text(cy - 135, 'Para el adulto', 26, '#7B5EA7'), text(cy - 40, question, 42, INK_CSS), no, yes]);
}
