import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateQuiz, QUIZ_KINDS, spokenHelp, type AgeBand, type QuizContext, type QuizKind } from '../../learning/quiz';
import { createRng } from '../../learning/quiz/rng';
import { WORLDS } from '../worlds/registry';
import { clipId, clipUrl } from './lalo-clips';

const BANDS: AgeBand[] = ['small', 'medium', 'big'];
const CTX: QuizContext = {
  alias: 'LUCIA',
  ambients: ['prado', 'flores', 'bosque', 'noche'],
  recap: { level: 6, ambient: 'noche', hedgehogs: 3, bees: 2, cookies: 5, blocksHit: 5, blocksTotal: 10 },
};

function phrases(kinds: Iterable<QuizKind>): string[] {
  const out = new Set<string>();
  for (const kind of kinds) {
    for (const band of BANDS) {
      for (let seed = 1; seed <= 60; seed++) for (const q of generateQuiz(kind, band, createRng(seed), CTX)) out.add(spokenHelp(q));
    }
  }
  return [...out].sort();
}

describe('audios de la voz de Lalo', () => {
  it('la lista de frases está al día (si no, `-u` y `scripts/voz-de-lalo/generar.py`)', async () => {
    const list = Object.fromEntries(phrases(QUIZ_KINDS).map((t) => [clipId(t), t]));
    await expect(`${JSON.stringify(list, null, 2)}\n`).toMatchFileSnapshot('../../../scripts/voz-de-lalo/frases.json');
  });

  it('dos frases no comparten audio', () => {
    const all = phrases(QUIZ_KINDS);
    expect(new Set(all.map(clipId)).size).toBe(all.length);
  });

  it('todas las frases de los mundos publicados tienen audio', () => {
    const kinds = new Set(WORLDS.filter((w) => !w.gate?.devOnly).flatMap((w) => w.levels.map((_, i) => w.quizFor(i + 1))));
    expect(phrases(kinds).filter((t) => !existsSync(`public/${clipUrl(t)}`))).toEqual([]);
  });
});
