/** Dibujos de las pruebas del tiempo: los momentos del día, los relojes, las historias en fila y los trenes. */

import type { Visual } from '../../../learning/quiz/worlds/mundo-10/kinds';
import type { TrainColor } from '../../../learning/quiz/worlds/mundo-10/kinds';
import { audio } from '../../audio/audio-engine';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import { digits } from '../../ui/round-button';
import type { VisualDrawers } from '../view-entry';
import * as art from './art';
import { arrow, fit, hole, objAt, pulse, range, type Act, type At, type Box, type Img, type Part, type Play, type S } from './quiz-kit';

type Of<T extends Visual['type']> = Extract<Visual, { type: T }>;

const FRAME = { w: 156, h: 136 } as const;
const GAP = 40;
/** Dibujos enmarcados, unidos por flechas; los huecos, con borde rojo. */
function row(scene: S, v: Of<'inventos-row'>, w: number, h: number): Box {
  const n = v.items.length;
  const step = FRAME.w + GAP;
  const spots = v.items.map((_, i): At => ({ x: (i - (n - 1) / 2) * step, y: 0 }));
  const inside = { w: FRAME.w - 22, h: FRAME.h - 22 };
  const holders = v.items.map((item, i) => {
    const bed = item
      ? [bakeShared(scene, 'inventos-vineta', { x: -FRAME.w / 2, y: -FRAME.h / 2, width: FRAME.w, height: FRAME.h }, (g) => g.fillStyle(art.COPPER).fillRoundedRect(-FRAME.w / 2, -FRAME.h / 2, FRAME.w, FRAME.h, 16).fillStyle(0xffffff).fillRoundedRect(-FRAME.w / 2 + 5, -FRAME.h / 2 + 5, FRAME.w - 10, FRAME.h - 10, 12))]
      : hole(scene, 0, 0, FRAME.w, FRAME.h, v.items.filter((x) => !x).length === 1);
    const body = item ? drawExtraVisual(scene, item, inside.w, inside.h) : null;
    return scene.add.container(spots[i]!.x, 0, [...bed, ...(body ? [body] : [])]);
  });
  const frames = spots.filter((_, i) => !v.items[i]).map((s) => ({ ...s, ...inside }));
  const act: Act = {
    ...(v.tap ? { slots: spots.map((s) => ({ ...s, w: FRAME.w, h: FRAME.h })) } : {}),
    frames,
    async hint(p) {
      // Se iluminan, en su orden, los que están bien; el que estorba se queda apagado.
      const good = p.question.answer.form === 'choice' ? p.question.answer.correct[0] : -1;
      let k = 0;
      for (const [i, s] of spots.entries()) {
        if (i === good) continue;
        audio.sfx('tick', { index: ++k });
        p.glow(s.x, 0, 80, 2200 - k * 400);
        await p.sleep(430);
      }
      await p.sleep(1500);
    },
    async correct(p, id) {
      if (v.tap) {
        audio.sfx('inventos-encaja');
        await p.tween({ targets: holders[id], y: -34, angle: 5, duration: 220, yoyo: true, ease: 'Sine.easeOut' });
        return;
      }
      const at = frames[0];
      if (frames.length !== 1 || !at) return;
      const answer = drawExtraVisual(scene, p.question.options[id]!.visual, at.w, at.h);
      if (!answer) return;
      const size = answer.scale;
      // El «?» deja su sitio a la respuesta.
      for (const mark of holders[v.items.indexOf(null)]!.list.slice(1)) (mark as Img).setVisible(false);
      answer.setPosition(at.x, at.y).setScale(size * 1.5).setAlpha(0);
      holders[0]!.parentContainer.add(answer);
      await p.tween({ targets: answer, scale: size, alpha: 1, duration: 320, ease: 'Back.easeIn' });
      audio.sfx('inventos-encaja');
      await p.sleep(400);
    },
  };
  return fit(scene, [...range(n - 1).map((i) => arrow(scene, spots[i]!.x + step / 2, 0, 0.5)), ...holders], n * step - GAP + 6, FRAME.h + 8, w, h, 1.4, act);
}

/** Adelanta las agujas de `face` de hora en hora, contando. */
async function countHours(scene: S, p: Play, face: art.ClockFace, from: number, hours: number, at: At, r: number): Promise<void> {
  for (let k = 1; k <= hours; k++) {
    const t = { h: from + k - 1 };
    await p.tween({
      targets: t,
      h: from + k,
      duration: 420,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        face.hour.setAngle(t.h * 30);
        face.minute.setAngle(t.h * 360);
      },
    });
    audio.sfx('inventos-campana', { index: k });
    const a = ((from + k) * 30 - 90) * (Math.PI / 180);
    p.glow(at.x + Math.cos(a) * r * 0.69, at.y + Math.sin(a) * r * 0.69, 20, 700);
    await p.sleep(260);
  }
}

const RIM: Readonly<Record<TrainColor, number>> = { verde: art.IRON, roja: art.BRICK, azul: art.LONG_HAND };
const train = (scene: S, color: TrainColor, x: number, y: number, w: number): Img => {
  const img = scene.add.image(x, y, `inventos-trencito-${color}`);
  return img.setScale(w / img.width);
};

const BELL = { x: -96, y: -14 } as const;
function strikes(scene: S, v: Of<'inventos-strikes'>, w: number, h: number): Box {
  const bell = scene.add.image(BELL.x, BELL.y - 70, 'inventos-obj-campana').setOrigin(0.5, 0);
  bell.setScale(168 / bell.width);
  const parts: Part[] = [bell, digits(scene, 88, -24, String(v.n), 128)];
  if (v.half) {
    parts.push(
      bakeShared(scene, 'inventos-media', { x: -40, y: -40, width: 80, height: 80 }, (g) => {
        g.fillStyle(art.COPPER).fillCircle(0, 0, 38).fillStyle(art.PAPER).fillCircle(0, 0, 32);
        g.fillStyle(art.LONG_HAND).slice(0, 0, 32, -Math.PI / 2, Math.PI / 2).fillPath();
      }).setPosition(222, -24),
    );
  }
  // Una marca por campanada.
  const marks = range(v.n).map((k) => scene.add.circle((k - (v.n - 1) / 2) * 30, 84, 10, art.PAPER_SHADE));
  parts.push(...marks);
  const ring = async (p: Play, ms: number): Promise<void> => {
    for (const m of marks) {
      audio.sfx('inventos-campana', { index: 1 });
      m.setFillStyle(art.SHORT_HAND);
      bell.setAngle(-9);
      await p.tween({ targets: bell, angle: 9, duration: ms / 2, yoyo: true, ease: 'Sine.easeInOut' });
      bell.setAngle(0);
    }
    if (v.half) audio.sfx('inventos-tictac');
  };
  const act: Act = {
    hint: async (p) => {
      await ring(p, 380);
      await p.sleep(900);
    },
    correct: (p) => ring(p, Math.min(200, 1400 / v.n)),
  };
  return fit(scene, parts, 530, 210, w, h, 1.3, act);
}

const RAIL = 62;
function track(scene: S, v: Of<'inventos-track'>, w: number, h: number): Box {
  const n = v.trains.length;
  const step = 176;
  const nw = (n + 1) * step + 150;
  const xs = v.trains.map((_, i) => v.dir * (-nw / 2 + step * (i + 0.62)));
  const trains = v.trains.map((c, i) => train(scene, c, xs[i]!, 0, 150).setFlipX(v.dir < 0));
  const rail = bakeShared(scene, `inventos-via-${nw}`, { x: -nw / 2, y: 0, width: nw, height: 26 }, (g) => {
    g.fillStyle(art.WOOD);
    for (let x = -nw / 2 + 8; x < nw / 2 - 16; x += 36) g.fillRect(x, 8, 18, 16);
    g.fillStyle(art.STEEL_DARK).fillRoundedRect(-nw / 2, 2, nw, 9, 4);
  }).setPosition(0, RAIL);
  const end = v.dir * (nw / 2 - 90);
  const station = scene.add.image(end, RAIL + 4, 'inventos-estacion').setOrigin(0.5, 1);
  station.setScale(200 / station.width);
  const go = async (p: Play, ms: number): Promise<void> => {
    audio.sfx('inventos-silbato');
    await p.tween({ targets: trains, x: `+=${v.dir * (Math.abs(end - xs[n - 1]!) - 60)}`, duration: ms, ease: 'Sine.easeInOut' });
  };
  const act: Act = {
    slots: xs.map((x) => ({ x, y: 0, w: step - 8, h: 160 })),
    idle: () => [pulse(scene, trains, { x: `+=${v.dir * 12}` }, 900)],
    async hint(p) {
      await go(p, 1500);
      p.glow(end - v.dir * 60, 0, 78, 900);
      audio.sfx('inventos-campana', { index: 4 });
      await p.sleep(1200);
    },
    correct: (p) => go(p, 900),
  };
  return fit(scene, [rail, station, ...trains], nw, 270, w, h, 1.4, act);
}

const WAIT_R = 92;
function wait(scene: S, v: Of<'inventos-wait'>, w: number, h: number): Box {
  const now = art.clock(scene, WAIT_R, { h: v.now, m: 0 }, { numbers: true, rim: art.BRASS }).setPosition(-170, 0) as art.ClockFace;
  const then = art.clock(scene, WAIT_R * 0.8, { h: v.h, m: 0 }, { numbers: true }).setPosition(170, -22);
  const engine = train(scene, 'verde', 170, 82, 96);
  const act: Act = {
    hint: async (p) => {
      await countHours(scene, p, now, v.now, v.h - v.now, { x: -170, y: 0 }, WAIT_R);
      await p.sleep(800);
    },
    async correct(p) {
      audio.sfx('inventos-silbato');
      await p.tween({ targets: engine, x: 250, duration: 700, ease: 'Quad.easeIn' });
    },
  };
  return fit(scene, [now, arrow(scene, 0, 0), then, engine], 560, 230, w, h, 1.3, act);
}

function clockModel(scene: S, v: Of<'inventos-clock'>, w: number, h: number): Box {
  const R = 100;
  const face = art.clock(scene, R, v, { numbers: v.numbers ?? false, rim: v.numbers ? art.BRASS : art.IRON });
  const act: Act = {
    async hint(p) {
      const hours = p.question.options.map((o) => (o.visual.type === 'inventos-departure' ? o.visual.h : Infinity));
      const next = Math.min(...hours);
      if (Number.isFinite(next)) {
        // El tiempo pasa hasta que sale el primero.
        await countHours(scene, p, face, v.h, next - v.h, { x: 0, y: 0 }, R);
        audio.sfx('inventos-silbato');
        await p.sleep(900);
        return;
      }
      // Primero la aguja corta y después la larga.
      for (const [k, hand] of [face.hour, face.minute].entries()) {
        audio.sfx('inventos-campana', { index: k * 3 });
        await p.tween({ targets: hand, scaleX: 2, scaleY: 1.2, duration: 200, yoyo: true, repeat: 2 });
        await p.sleep(300);
      }
      await p.sleep(400);
    },
    correct: (p) => p.tween({ targets: face.minute, angle: face.minute.angle + 360, duration: 700, ease: 'Sine.easeInOut' }),
  };
  return fit(scene, [face], 2 * R + 4, 2 * R + 4, w, h, 1.2, act);
}

type Time = 'inventos-obj' | 'inventos-sky' | 'inventos-clock' | 'inventos-strikes' | 'inventos-row' | 'inventos-track' | 'inventos-departure' | 'inventos-wait' | 'inventos-spot';

export const TIME_VISUALS: Pick<VisualDrawers<Visual>, Time> = {
  'inventos-obj': (scene, v, w, h) => fit(scene, [objAt(scene, v.obj, 0, 0, 190, 152)], 190, 152, w, h, 1.4),
  'inventos-sky': (scene, v, w, h) => fit(scene, [scene.add.image(0, 0, `inventos-cielo-${v.moment}`).setDisplaySize(240, 180)], 240, 180, w, h, 1.2),
  'inventos-clock': clockModel,
  'inventos-strikes': strikes,
  'inventos-row': row,
  'inventos-track': track,
  'inventos-departure': (scene, v, w, h) => fit(scene, [art.clock(scene, 56, { h: v.h, m: 0 }, { numbers: true, rim: RIM[v.train] }).setPosition(0, -32), train(scene, v.train, 0, 66, 92)], 130, 212, w, h, 1.2),
  'inventos-wait': wait,
  'inventos-spot': (scene) => scene.add.container(0, 0),
};
