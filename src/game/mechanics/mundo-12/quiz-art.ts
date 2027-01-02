/** Dibujos, zonas y pictogramas de las pruebas de la bandera del robot. */

import Phaser from 'phaser';
import { shape } from '../../../learning/challenges/robot-cards';
import type { Visual as AnyVisual } from '../../../learning/quiz/types';
import type { Pic, QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-12/kinds';
import { audio } from '../../audio/audio-engine';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import { digits } from '../../ui/round-button';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { fit, pulse, type Act, type At, type Box, type Part, type S } from './quiz-kit';
import { liveView } from './quiz-views';

type Of<T extends Visual['type']> = Extract<Visual, { type: T }>;

/** Color de las cifras sobre papel. */
const INK = '#15223F';

/** La cabeza del robot, de `w` px de ancho, con sus ojos: abiertos, o uno a medias cuando duda. */
function head(scene: S, w: number, sure: boolean): Box {
  const img = scene.add.image(0, 0, 'ia-robot-cabeza');
  img.setScale(w / img.width);
  const eyes = bakeShared(scene, `ia-mirada-${sure}-${Math.round(w)}`, { x: -w / 2, y: -w / 4, width: w, height: w / 2 }, (g) => {
    g.fillStyle(art.GLOW).fillRoundedRect(w * 0.08, -w * 0.08, w * 0.09, w * 0.17, w * 0.045);
    if (sure) g.fillRoundedRect(-w * 0.17, -w * 0.08, w * 0.09, w * 0.17, w * 0.045);
    else g.fillRoundedRect(-w * 0.18, w * 0.01, w * 0.1, w * 0.06, w * 0.03);
  });
  return scene.add.container(0, 0, [img, eyes.setY(img.displayHeight * 0.03)]);
}

/** Luz del robot, de `s` px: llena y quieta cuando está seguro; a medias y con «?» cuando duda. */
function gauge(scene: S, sure: boolean, s: number): Box {
  const level = bakeShared(scene, `ia-nivel-${sure}-${Math.round(s)}`, { x: -s / 2, y: -s * 0.12, width: s, height: s * 0.24 }, (g) => {
    const n = sure ? 5 : 1;
    for (let k = 0; k < 5; k++) g.fillStyle(k < n ? (sure ? art.GOOD : art.PAINT.naranja) : 0xd5d9e2).fillRoundedRect(-s * 0.47 + k * s * 0.19, -s * 0.08, s * 0.16, s * 0.16, s * 0.04);
  }).setY(-s * 0.38);
  const face = scene.add.container(0, 0, [head(scene, s * 0.74, sure).setY(s * 0.1), level]);
  return sure ? face : face.add(digits(scene, s * 0.38, -s * 0.08, '?', s * 0.34, '#B96616'));
}

const heart = (scene: S, s: number): Phaser.GameObjects.Image =>
  bakeShared(scene, `ia-corazon-${Math.round(s)}`, { x: -s / 2, y: -s / 2, width: s, height: s }, (g) => {
    g.fillStyle(0xe2574c).fillCircle(-s * 0.2, -s * 0.12, s * 0.23).fillCircle(s * 0.2, -s * 0.12, s * 0.23);
    g.fillTriangle(-s * 0.415, -s * 0.03, s * 0.415, -s * 0.03, 0, s * 0.42);
  });

/** Algo que hace falta: un abrazo para el niño, unas tarjetas por ordenar o un suelo por recoger. */
function task(scene: S, t: Extract<Pic, { is: 'task' }>['task'], s: number): Box {
  if (t === 'abrazo') return scene.add.container(0, 0, [art.picture(scene, 'ia-nino', s * 0.8, s).setX(-s * 0.14), heart(scene, s * 0.4).setPosition(s * 0.28, -s * 0.26)]);
  if (t === 'ordenar') {
    const at = [[-0.25, -0.2, -14], [0.24, -0.24, 12], [-0.2, 0.25, 9], [0.27, 0.2, -10]] as const;
    const cards = [shape('circulo', 'rojo'), shape('cuadrado', 'azul'), shape('cuadrado', 'rojo'), shape('circulo', 'azul')];
    return scene.add.container(0, 0, at.map(([x, y, a], k) => art.card(scene, cards[k]!, s * 0.42).setPosition(x * s, y * s).setAngle(a)));
  }
  const floor = bakeShared(scene, `ia-suelo-sucio-${Math.round(s)}`, { x: -s / 2, y: -s / 2, width: s, height: s }, (g) => {
    g.fillStyle(0xc99b67).fillRoundedRect(-s / 2, s * 0.1, s, s * 0.32, s * 0.05);
    g.fillStyle(0xa97c4c).fillRect(-s / 2, s * 0.25, s, s * 0.02);
    g.fillStyle(0x7c6a58);
    for (const [x, y, r] of [[-0.36, 0.17, 0.035], [-0.1, 0.33, 0.045], [0.12, 0.17, 0.03], [0.36, 0.32, 0.04], [-0.3, 0.35, 0.028], [0.24, 0.2, 0.026]] as const) g.fillCircle(x * s, y * s, r * s);
    // Papeles arrugados.
    for (const [x, y, r] of [[-0.24, 0.04, 0.15], [0.18, 0.02, 0.18]] as const) {
      g.fillStyle(0xf3cf73).fillPoints(Array.from({ length: 9 }, (_, k) => new Phaser.Math.Vector2(x * s + Math.cos((k * Math.PI) / 4.5) * r * s * (k % 2 ? 0.82 : 1), y * s + Math.sin((k * Math.PI) / 4.5) * r * s * (k % 2 ? 0.82 : 1))), true);
      g.lineStyle(s * 0.014, 0xc59a35).lineBetween((x - r * 0.5) * s, (y - r * 0.2) * s, (x + r * 0.1) * s, (y + r * 0.3) * s).lineBetween((x + r * 0.1) * s, (y + r * 0.3) * s, (x + r * 0.5) * s, (y - r * 0.4) * s);
    }
  });
  return scene.add.container(0, 0, [floor]);
}

/** Tableta que pide algo, de `s` px de alto. */
function tablet(scene: S, key: string, s: number): Box {
  const body = bakeShared(scene, `ia-tableta-${Math.round(s)}`, { x: -s * 0.5, y: -s / 2, width: s, height: s }, (g) => {
    g.fillStyle(art.NIGHT).fillRoundedRect(-s * 0.46, -s / 2, s * 0.92, s, s * 0.09);
    g.fillStyle(0xdff1ee).fillRoundedRect(-s * 0.39, -s * 0.42, s * 0.78, s * 0.84, s * 0.04);
  });
  return scene.add.container(0, 0, [body, art.picture(scene, `ia-${key}`, s * 0.54, s * 0.56).setY(-s * 0.1), digits(scene, 0, s * 0.3, '?', s * 0.22, INK)]);
}

/** `n` platos en fila. */
function plates(scene: S, n: number, w: number, h: number): Box {
  const side = Math.min(w / (1 + (n - 1) * 0.55), h);
  return scene.add.container(0, 0, Array.from({ length: n }, (_, k) =>
    bakeShared(scene, `ia-plato-${Math.round(side)}`, { x: -side / 2, y: -side / 2, width: side, height: side }, (g) => {
      g.fillStyle(0x9fb4cf).fillCircle(0, side * 0.02, side * 0.46).fillStyle(0xe9f0f8).fillCircle(0, 0, side * 0.45).fillStyle(0xc9d8ea).fillCircle(0, 0, side * 0.29).fillStyle(0xf7fafd).fillCircle(0, 0, side * 0.27);
    }).setX((k - (n - 1) / 2) * side * 0.55)));
}

function drawPic(scene: S, { pic: p }: Of<'ia-pic'>, w: number, h: number): Box {
  const s = Math.min(w, h);
  const wrap = (o: Part): Box => scene.add.container(0, 0, [o]);
  switch (p.is) {
    case 'card':
      return wrap(art.cardFigure(scene, p.card, s * 0.94));
    case 'svg':
      // El robot, con sus ojos.
      if (p.key === 'robot-point') return wrap(new art.Robot(scene, 0, h / 2, h * 0.97, 'point').root);
      return wrap(art.picture(scene, `ia-${p.key}`, w, h));
    case 'basket':
      return wrap(art.basket(scene, p.color, Math.min(w, h / 0.84) * 0.96));
    case 'rule': {
      const n = p.rule.length;
      const side = Math.min((w - 12) / (n * 1.1), h - 12) * 0.9;
      const bed = bakeShared(scene, `ia-regla-${Math.round(w)}-${Math.round(h)}-${n}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
        const bw = Math.min(w, side * n * 1.1 + side * 0.34);
        const bh = Math.min(h, side * 1.34);
        g.fillStyle(art.NIGHT).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, side * 0.2);
      });
      return scene.add.container(0, 0, [bed, art.ruleIcon(scene, p.rule, side * 0.94)]);
    }
    case 'gauge':
      return gauge(scene, p.sure, s);
    case 'tablet':
      return tablet(scene, p.key, s);
    case 'task':
      return task(scene, p.task, s);
    case 'plates':
      return plates(scene, p.n, w, h);
  }
}

/** Lo que hay en una casilla: los dibujos comunes y los de este mundo. */
function content(scene: S, v: AnyVisual, w: number, h: number): Part {
  if (v.type === 'digit') return digits(scene, 0, 0, String(v.value), Math.min(w, h) * 0.8, INK);
  return drawExtraVisual(scene, v, w, h) ?? scene.add.container();
}

/** Medidas de la lección, en unidades del dibujo. */
const CARD = 124;
const GAP = 14;
const TAG = 62;
const WORD_TAG = 92;
const ROBOT = { w: 128, h: 190 } as const;
/** Ancho de una casilla con una palabra. */
const WORD_W = 158;

/** El robot y sus tarjetas en fila: las etiquetas debajo, y el hueco de la que falta. */
function drawLesson(scene: S, v: Of<'ia-lesson'>, w: number, h: number): Box {
  const tags = v.cells.some((c) => c.tag !== undefined);
  const wordy = v.cells.some((c) => c.pic?.type === 'word' || c.tag?.type === 'word');
  const cw = wordy ? WORD_W : CARD;
  const n = v.cells.length;
  const rowW = n * cw + (n - 1) * GAP;
  const nw = ROBOT.w + 26 + rowW;
  // Una palabra necesita una etiqueta más alta.
  const th = v.cells.some((c) => c.tag?.type === 'word') ? WORD_TAG : TAG;
  const nh = Math.max(ROBOT.h, CARD + (tags ? th + 12 : 0) + 24);
  const left = -nw / 2;
  const robot = new art.Robot(scene, left + ROBOT.w / 2 - 6, nh / 2 - 6, ROBOT.h - 16, 'point', v.tap || v.doubt ? 'doubt' : 'on');
  if (v.doubt) {
    const think = scene.add.container(0, 0, [art.ruleIcon(scene, [v.doubt[0]!], 42).setX(-34), digits(scene, 0, 0, '?', 34, '#FFE7A3'), art.ruleIcon(scene, [v.doubt[1]!], 42).setX(34)]);
    robot.show(think, 112, 46);
  }
  const top = tags ? -(th + 12) / 2 : 0;
  const spots = v.cells.map((_, i): At => ({ x: left + ROBOT.w + 26 + cw / 2 + i * (cw + GAP), y: top }));
  const holes: number[] = [];
  const cells = v.cells.map((c, i): Box => {
    const box = scene.add.container(spots[i]!.x, spots[i]!.y);
    if (c.pic) box.add([art.plate(scene, CARD, undefined, cw), content(scene, c.pic, cw * (wordy ? 0.9 : 0.78), CARD * 0.78)]);
    else {
      holes.push(i);
      box.add([art.slot(scene, CARD), digits(scene, 0, 0, '?', 64, '#FFE7A3')]);
    }
    if (c.tag !== undefined) {
      const y = CARD / 2 + 12 + th / 2;
      const below: Phaser.GameObjects.GameObject[] = c.tag ? [art.plate(scene, th, undefined, c.tag.type === 'word' ? cw : Math.min(cw, CARD)).setY(y), scene.add.container(0, y, [content(scene, c.tag, (c.tag.type === 'word' ? cw : CARD) * 0.86, th * 0.84) as Box])] : [art.slot(scene, th).setY(y), digits(scene, 0, y, '?', 38, '#FFE7A3')];
      box.add(below);
      if (c.tag === null && c.pic) holes.push(i);
    }
    if (c.mark) box.add(art.mark(scene, c.mark === 'yes', 38).setPosition(cw / 2 - 8, -CARD / 2 + 8));
    return box;
  });
  const tall = CARD + (tags ? th + 12 : 0);
  const look = v.look ?? v.cells.flatMap((c, i) => (c.pic ? [i] : []));
  const showRule = (): void => {
    if (!v.rule) return;
    robot.show(art.ruleIcon(scene, v.rule, 44), v.rule.length * 48, 44).face('on');
  };
  const act: Act = {
    ...(v.tap ? { slots: spots.map((s) => ({ x: s.x, y: 0, w: cw, h: tall })) } : {}),
    frames: v.cells.flatMap((c, i) => (c.pic ? [] : [{ ...spots[i]!, w: CARD * 0.84, h: CARD * 0.84 }])),
    idle: () => (holes.length ? [pulse(scene, cells[holes[0]!]!, { scale: { from: 1, to: 1.05 } })] : []),
    async hint(p) {
      // La regla en la pantalla, y las tarjetas que la cumplen, de una en una.
      const right = p.question.answer.form === 'choice' && v.tap ? p.question.answer.correct : p.question.answer.form === 'multi' && v.tap ? p.question.answer.targets : [];
      showRule();
      if (v.rule) audio.sfx('ia-pitido');
      await p.sleep(500);
      const good = look.filter((i) => !right.includes(i));
      for (const [k, i] of good.entries()) {
        audio.sfx('tick', { index: k + 1 });
        p.glow(spots[i]!.x, 0, tall * 0.56, 2600 - k * 400);
        await p.sleep(480);
      }
      await p.sleep(1500);
    },
    async correct(p, id) {
      showRule();
      robot.face('thanks').hop(2);
      audio.sfx('ia-gracias');
      const visual = p.question.options.find((o) => o.id === id)?.visual;
      const hole = holes[0];
      if (v.tap) {
        const c = cells[id];
        if (c && p.question.answer.form === 'choice') await p.tween({ targets: c, y: c.y - 46, angle: 10, alpha: 0.35, duration: 380, ease: 'Quad.easeOut' });
      } else if (visual && hole !== undefined && p.question.answer.form === 'choice') {
        // La respuesta ocupa su hueco.
        const c = v.cells[hole]!;
        const inTag = c.pic !== null;
        const y = inTag ? CARD / 2 + 12 + th / 2 : 0;
        const wide = visual.type === 'word' ? cw : inTag ? CARD : cw;
        const bed = art.plate(scene, inTag ? th : CARD, undefined, wide);
        const put = scene.add.container(0, y, [bed, content(scene, visual, wide * 0.84, (inTag ? th : CARD) * 0.82)]).setScale(0);
        cells[hole]!.setScale(1).add(put);
        await p.tween({ targets: put, scale: 1, duration: 300, ease: 'Back.easeOut' });
      }
      await p.sleep(750);
    },
  };
  return fit(scene, [robot.root, ...cells], nw, nh, w, h, 1.5, act);
}

/** Dos cajas montadas: los tres sitios, de izquierda a derecha, y la tarjeta encima. */
function drawBoxes(scene: S, v: Of<'ia-boxes'>, w: number, h: number): Box {
  const nw = 660;
  const nh = 400;
  const xs = [-205, 0, 205];
  const y = 70;
  const trays = bakeShared(scene, 'ia-dos-cajas', { x: -nw / 2, y: y - 124, width: nw, height: 250 }, (g) => {
    for (const [x, c] of [[-310, art.PAINT.azul], [-110, art.PAINT.naranja]] as const) g.fillStyle(c, 0.36).fillRoundedRect(x, y - 120, 420, 240, 34);
    for (const [x, c] of [[-310, 0x7fb0ea], [-110, 0xf3b46c]] as const) g.lineStyle(7, c).strokeRoundedRect(x + 4, y - 116, 412, 232, 32);
  });
  const label = (x: AnyVisual, at: number): Box => scene.add.container(at, y + 84, [art.plate(scene, 74, undefined, 96), content(scene, x, 80, 62)]);
  const item = scene.add.container(0, -138, [art.plate(scene, 116), content(scene, v.item, 92, 92)]);
  const marks = xs.map((x) => art.slot(scene, 92).setPosition(x, y - 26).setAlpha(0.75));
  const inA = scene.add.container();
  const act: Act = {
    slots: xs.map((x) => ({ x, y, w: 180, h: 236 })),
    idle: () => [pulse(scene, item, { y: item.y - 8 })],
    async hint(p) {
      const at = p.question.answer.form === 'choice' ? p.question.answer.correct[0]! : 0;
      // Cada caja, por separado: ¿tiene la tarjeta lo que dice?
      for (const [k, has] of [at < 2, at > 0].entries()) {
        const x = k ? 205 : -205;
        audio.sfx(has ? 'ia-pitido' : 'ia-duda');
        p.glow(x, y + 84, 70, 2400);
        const m = art.mark(scene, has, 54).setPosition(x + 62, y + 50);
        inA.add(m);
        await p.sleep(1300);
      }
      await p.sleep(900);
    },
    async correct(p, id) {
      audio.sfx('ia-gracias');
      marks[id]!.setVisible(false);
      await p.tween({ targets: item, x: xs[id]!, y: y - 26, scale: 0.84, duration: 420, ease: 'Quad.easeInOut' });
      await p.sleep(700);
    },
  };
  return fit(scene, [trays, ...marks, label(v.a, -205), label(v.b, 205), item, inA], nw, nh, w, h, 1.3, act);
}

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'ia-pic': drawPic,
  'ia-lesson': drawLesson,
  'ia-boxes': drawBoxes,
  'ia-spot': (scene) => scene.add.container(),
};

/** Zonas de un modelo apaisado y sus respuestas. */
const area = (w: number, h = 184): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({ prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell: [w, h] });
const icons = (...list: readonly (readonly [string, number, number, number])[]) => (scene: S, size: number): Part[] => list.map(([key, x, y, k]) => art.picture(scene, `ia-${key}`, k * size).setPosition(x * size, y * size));
const PAIR = { a: shape('circulo', 'rojo'), b: shape('cuadrado', 'azul') };
const pair = (ok: boolean) => (scene: S, size: number): Part[] => [art.card(scene, PAIR.a, size * 0.36).setPosition(-size * 0.19, 0), art.card(scene, ok ? PAIR.a : PAIR.b, size * 0.36).setPosition(size * 0.19, 0), art.mark(scene, ok, size * 0.22).setPosition(size * 0.34, -size * 0.2)];

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'goes-with': { area: area(200), pictogram: pair(true), view: liveView },
  'odd-example': { area: area(200), pictogram: pair(false), view: liveView },
  'robot-guess': { area: area(190), pictogram: (scene, size) => [head(scene, size * 0.66, true)], view: liveView },
  'fix-label': { area: area(200), pictogram: (scene, size) => [art.picture(scene, 'ia-obj-gato', size * 0.44).setY(-size * 0.1), art.basket(scene, 'rojo', size * 0.34).setY(size * 0.24)], view: liveView },
  'find-rule': { area: area(220), pictogram: (scene, size) => [art.ruleIcon(scene, [{ is: 'forma', v: 'estrella' }], size * 0.56)], view: liveView },
  'more-examples': { area: area(190), pictogram: icons(['obj-manzana', -0.17, 0, 0.36], ['obj-manzana-abierta', 0.18, 0, 0.36]), view: liveView },
  'sure-unsure': { area: area(200), pictogram: (scene, size) => [gauge(scene, false, size * 0.6)], view: liveView },
  'robot-steps': { area: area(218), pictogram: icons(['obj-semilla', -0.18, 0.05, 0.3], ['obj-flor', 0.16, 0, 0.44]), view: liveView },
  'sort-boxes': { area: area(200), pictogram: (scene, size) => [art.basket(scene, 'azul', size * 0.34).setX(-size * 0.19), art.basket(scene, 'naranja', size * 0.34).setX(size * 0.19)], view: liveView },
  'real-or-picture': { area: area(200), pictogram: icons(['obj-gato', -0.19, 0, 0.38], ['dibujo-gato', 0.19, 0, 0.36]), view: liveView },
  'kind-choice': { area: area(240), pictogram: (scene, size) => [head(scene, size * 0.38, true).setPosition(-size * 0.15, size * 0.06), art.picture(scene, 'ia-mayor', size * 0.6).setX(size * 0.2)], view: liveView },
  'robot-review': { area: area(200), pictogram: (scene, size) => [head(scene, size * 0.66, true)] },
};
