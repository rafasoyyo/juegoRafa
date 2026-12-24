/**
 * Solo en desarrollo: `__cuentas()` y `__lectura()` en la consola abren una prueba con las preguntas de
 * cuentas o de lectura, y `__cuentas('medium')`, las de 5 a 6 años. Sustituye la prueba del primer nivel
 * hasta recargar.
 */

import type Phaser from 'phaser';
import { createRng, QUIZ_GENERATORS, type QuizKind, type Question } from '../../../../learning/quiz';
import { makeOperation, operationQuestion, type SkillBand } from '../../../../learning/quiz/sums';
import { readingQuestion, SENTENCES, withSyllables, WORDS } from '../../../../learning/quiz/words';
import { WORLDS } from '../../../worlds/registry';

export function installSkills(game: Phaser.Game): void {
  const world = WORLDS[0]!;
  const kind: QuizKind = world.quizFor(1);
  const rng = createRng(Date.now());
  const play = (questions: Question[]): void => {
    Object.assign(QUIZ_GENERATORS, { [kind]: () => questions });
    for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
    game.scene.start('Quiz', { world: world.id, level: 1 });
  };
  Object.assign(window, {
    __cuentas(band: SkillBand = 'big'): void {
      const max = band === 'big' ? 20 : 10;
      play((['add', 'sub', 'mul', 'div'] as const).map((op) => operationQuestion(kind, band, rng, makeOperation(rng, op, band, max), { type: 'object', object: 'cookie' })));
    },
    __lectura(band: SkillBand = 'big'): void {
      const list = withSyllables(WORDS, band === 'big' ? 3 : 2);
      const last = band === 'big' ? { letters: 'lower', list: SENTENCES } as const : { letters: 'lower', list } as const;
      play([readingQuestion(kind, band, rng, { letters: 'upper', list }), readingQuestion(kind, band, rng, last)]);
    },
  });
}
