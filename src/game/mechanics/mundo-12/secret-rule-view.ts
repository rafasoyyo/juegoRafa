/**
 * Reto «La regla secreta» (`docs/MUNDO-12.md`, reto D) sobre la pieza `piedras`: el robot enseña una tarjeta que cumple
 * su regla y otra que no, y solo aguantan las plataformas que la cumplen. El cartel se repite a medio foso, porque allí
 * la orilla ya no se ve; con dos reglas, es donde cambia.
 */

import type Phaser from 'phaser';
import { secrets, type SecretChallenge, type SecretPart } from '../../../learning/challenges/secret-rule';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { TILE } from '../../levels/types';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { SECRET } from './sizes';

const PLATE_H = 96;
const CARD = 82;
const COL = 96;
const PANEL_H = 118;
/** Altura del centro del cartel sobre el suelo. */
const PANEL_UP = 372;
const ROBOT_H = 168;
const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const HINT1_MS = 1700;

interface Panel {
  part: number;
  cx: number;
  y: number;
  cards: Phaser.GameObjects.Container[];
  glow: Phaser.GameObjects.Image;
  lights: Phaser.GameObjects.Image[];
}

const lamp = (scene: Phaser.Scene, on: boolean): Phaser.GameObjects.Image =>
  bakeShared(scene, `ia-piloto-${on}`, { x: -9, y: -9, width: 18, height: 18 }, (g) => g.fillStyle(art.BRASS_DARK).fillCircle(0, 0, 8.5).fillStyle(on ? art.MINT : 0x44547d).fillCircle(0, 0, 6));

/** Cartel colgado: a la izquierda la que sí, a la derecha las que no y, debajo, una luz por plataforma buena. */
function drawPanel({ scene, ground }: StonesStage, part: number, p: SecretPart, good: number, cx: number): Panel {
  const all = [p.yes, ...p.no];
  const w = all.length * COL + 34;
  const y = ground - PANEL_UP;
  const left = cx - w / 2;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  g.fillStyle(art.STEEL_DARK).fillRect(left + 22, 0, 7, y - 40).fillRect(left + w - 29, 0, 7, y - 40);
  art.paintPanel(g, left, y - PANEL_H / 2, w, PANEL_H);
  g.fillStyle(0x1f5c4a).fillRoundedRect(left + 6, y - PANEL_H / 2 + 6, COL + 4, PANEL_H - 12, 10);
  g.fillStyle(0x5a2a38).fillRoundedRect(left + COL + 20, y - PANEL_H / 2 + 6, p.no.length * COL + 8, PANEL_H - 12, 10);
  g.fillStyle(art.CREAM_DARK).fillRoundedRect(cx - good * 13 - 8, y + PANEL_H / 2 + 2, good * 26 + 16, 26, 10);
  bakePiece(scene, g, { x: left - 8, y: 0, width: w + 16, height: y + PANEL_H / 2 + 30 });
  const x = (i: number): number => left + 8 + COL / 2 + i * COL + (i > 0 ? 16 : 0);
  const glow = art.drawGlow(scene, x(0), y, 170).setDepth(DEPTH - 1).setAlpha(0);
  const cards = all.map((c, i) => {
    const sign = art.mark(scene, i === 0, 32).setPosition(CARD / 2 - 6, CARD / 2 - 6);
    return scene.add.container(x(i), y - 3, [art.card(scene, c, CARD), sign]).setDepth(DEPTH);
  });
  const lights = Array.from({ length: good }, (_, k) => {
    const lx = cx + (k - (good - 1) / 2) * 26;
    lamp(scene, false).setPosition(lx, y + PANEL_H / 2 + 15).setDepth(DEPTH - 1);
    return lamp(scene, true).setPosition(lx, y + PANEL_H / 2 + 15).setDepth(DEPTH).setScale(0);
  });
  return { part, cx, y, cards, glow, lights };
}

function look(stage: StonesStage, plan: SecretChallenge): StonesLook {
  const { scene, ground } = stage;
  const pit = scene.add.graphics().setDepth(DEPTH - 2);
  art.paintPit(pit, stage.x, stage.width, ground);
  bakeGraphics(scene, pit, { x: stage.x, y: ground, width: stage.width, height: 102 });
  const goodOf = (part: number): number => plan.stones.filter((s) => s.good && s.card && s.part === part).length;
  const rest = plan.stones.find((s) => !s.card);
  const midX = stage.x + (rest ? rest.x * TILE : stage.width / 2);
  const last = plan.parts.length - 1;
  const panels = [drawPanel(stage, 0, plan.parts[0]!, goodOf(0), stage.sampleX - 20), drawPanel(stage, last, plan.parts[last]!, goodOf(last), midX)];
  const robot = new art.Robot(scene, stage.sampleX - 70, ground + 3, ROBOT_H, 'point');
  robot.root.setDepth(DEPTH - 1);
  const glows: Phaser.GameObjects.Image[] = [];
  const placed = new Set<number>();
  const lit = plan.parts.map(() => 0);

  const flash = (g: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(g);
    g.setAlpha(0);
    scene.tweens.add({ targets: g, alpha: 1, duration: FLASH_MS, yoyo: true, hold: stay });
  };
  const beat = (p: Panel): void => {
    const c = p.cards[0]!;
    scene.tweens.killTweensOf(c);
    c.setScale(1);
    scene.tweens.add({ targets: c, scale: 1.16, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
    flash(p.glow, 900);
  };
  return {
    stone(i, w) {
      const s = plan.stones[i]!;
      const plate = bakeShared(scene, `ia-losa-${Math.round(w)}-${s.card !== undefined}`, { x: -w / 2, y: 0, width: w, height: PLATE_H }, (g) => {
        g.fillStyle(art.STEEL_DARK).fillRoundedRect(-w / 2, 4, w, PLATE_H - 6, 14);
        g.fillStyle(s.card ? art.STEEL : art.BRASS).fillRoundedRect(-w / 2, 0, w, PLATE_H - 12, 14);
        g.fillStyle(art.CREAM).fillRoundedRect(-w / 2, 0, w, 11, 5);
        if (s.card) return;
        // La de descanso: una flecha que sigue, y nada que mirar.
        for (const k of [-1, 0, 1]) g.fillStyle(art.GLOW).fillTriangle(k * 28 - 8, 30, k * 28 - 8, 62, k * 28 + 14, 46);
      });
      const glow = art.drawGlow(scene, 0, 50, 150).setAlpha(0);
      glows[i] = glow;
      return s.card ? [plate, glow, art.card(scene, s.card, 70).setPosition(0, 51)] : [plate, glow];
    },
    sinkSfx: 'ia-hundir',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    onStep(i) {
      const s = plan.stones[i]!;
      if (placed.has(i)) return;
      placed.add(i);
      if (!s.card) {
        // La regla cambia: el cartel de encima avisa.
        audio.sfx('ia-gracias');
        beat(panels[1]!);
        return;
      }
      const k = lit[s.part]!++;
      audio.sfx('ia-luz', { index: k });
      for (const p of panels) if (p.part === s.part) scene.tweens.add({ targets: p.lights[k], scale: 1, duration: 260, ease: 'Back.easeOut' });
    },
    hint1() {
      audio.sfx('ia-duda');
      robot.face('doubt');
      scene.time.delayedCall(HINT1_MS, () => robot.face('on'));
      for (const p of panels) {
        beat(p);
        // Lo que importa, suelto, sobre la tarjeta que sí.
        const icon = art.ruleIcon(scene, plan.parts[p.part]!.rule, 38).setPosition(p.cards[0]!.x, p.y - PANEL_H / 2 - 34).setDepth(DEPTH + 2).setScale(0);
        const back = bakeShared(scene, `ia-aviso-${plan.parts[p.part]!.rule.length}`, { x: -60, y: -28, width: 120, height: 56 }, (g) => {
          const w = plan.parts[p.part]!.rule.length * 42 + 14;
          g.fillStyle(art.MINT).fillRoundedRect(-w / 2 - 3, -27, w + 6, 54, 14).fillStyle(art.NIGHT).fillRoundedRect(-w / 2, -24, w, 48, 12);
        });
        icon.addAt(back, 0);
        scene.tweens.add({ targets: icon, scale: 1, duration: 200, ease: 'Back.easeOut', yoyo: true, hold: HINT1_MS, onComplete: () => icon.destroy() });
      }
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('ia-recuerdo', { index: 2 });
      const p = panels[1]!;
      art.sparks(scene, p.cx, p.y, DEPTH + 3, art.GLOW, 110);
      robot.face('thanks').pose('up');
    },
  };
}

export const secretRuleMechanic: ChallengeMechanic = piedras<SecretChallenge>({
  size: SECRET,
  planner: (band, rng, grade) => {
    const next = secrets(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.stones,
  look,
});
