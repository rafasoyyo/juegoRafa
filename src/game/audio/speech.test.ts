import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickVoice, Speech, type VoiceInfo } from './speech';

const voice = (lang: string, localService = true, isDefault = false): VoiceInfo => ({ lang, localService, default: isDefault });

describe('elegir la voz', () => {
  it('prefiere el español de España y, si no hay, otro español', () => {
    const es = voice('es-ES');
    const mx = voice('es-MX', true, true);
    expect(pickVoice([voice('en-US', true, true), mx, es])).toBe(es);
    expect(pickVoice([voice('en-US'), mx])).toBe(mx);
  });

  it('entiende los idiomas de Android', () => {
    const es = voice('es_ES');
    expect(pickVoice([voice('es_US'), es])).toBe(es);
  });

  it('nunca usa voces de internet ni de otro idioma', () => {
    expect(pickVoice([voice('es-ES', false), voice('en-US'), voice('est-EE')])).toBeUndefined();
  });
});

describe('hablar', () => {
  afterEach(() => vi.unstubAllGlobals());

  const fake = (voices: VoiceInfo[]) => {
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} });
    return { getVoices: () => voices, speak: vi.fn(), cancel: vi.fn() };
  };

  it('repetir corta la frase anterior y vuelve a empezar', () => {
    const synth = fake([voice('es-ES')]);
    const speech = new Speech(synth as unknown as SpeechSynthesis);
    speech.say('hola');
    speech.say('hola');
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });

  it('sin voz en español o sin síntesis no hace nada', () => {
    const synth = fake([voice('en-US')]);
    new Speech(synth as unknown as SpeechSynthesis).say('hola');
    expect(synth.speak).not.toHaveBeenCalled();
    expect(() => new Speech(undefined).say('hola')).not.toThrow();
  });
});
