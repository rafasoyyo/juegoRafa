import { describe, expect, it } from 'vitest';
import { answersDuringHelp, HELP_SHIELD_MS } from './help';

const open = { sinceMs: HELP_SHIELD_MS, locked: false, spent: false };

describe('responder durante la ayuda', () => {
  it('pasado el margen, el toque corta la ayuda y cuenta', () => {
    expect(answersDuringHelp(open)).toBe(true);
  });

  it('en el primer medio segundo no cuenta', () => {
    expect(HELP_SHIELD_MS).toBe(500);
    expect(answersDuringHelp({ ...open, sinceMs: HELP_SHIELD_MS - 1 })).toBe(false);
  });

  it('no corta una ayuda sin la que no se puede responder', () => {
    expect(answersDuringHelp({ ...open, sinceMs: 5000, locked: true })).toBe(false);
  });

  it('tocar una opción apagada o ya usada no corta la ayuda', () => {
    expect(answersDuringHelp({ ...open, spent: true })).toBe(false);
  });
});
