/**
 * Voz de Lalo con las voces del propio dispositivo (`speechSynthesis`), sin archivos ni dependencias. Es el
 * ensayo previo a la voz grabada: para cambiarla basta con sustituir este archivo.
 *
 * Solo se usan voces instaladas en el dispositivo (`localService`): las otras mandan el texto a un servidor.
 * Sin una voz en español, no suena nada.
 */

export type VoiceInfo = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'default'>;

/** Más despacio y un poco más agudo que la voz normal. */
const RATE = 0.9;
const PITCH = 1.1;

/** La mejor voz para leer en español de España: es-ES, si no, cualquier español; entre iguales, la del sistema. */
export function pickVoice<V extends VoiceInfo>(voices: readonly V[]): V | undefined {
  const score = (v: V): number => {
    // Android escribe «es_ES».
    const lang = v.lang.replace('_', '-').toLowerCase();
    if (!v.localService || !/^es(-|$)/.test(lang)) return 0;
    return (lang === 'es-es' ? 4 : 2) + (v.default ? 1 : 0);
  };
  let best: V | undefined;
  for (const v of voices) if (score(v) > (best ? score(best) : 0)) best = v;
  return best;
}

export class Speech {
  /** Se guarda mientras suena: algunos navegadores cortan la frase si el recolector se la lleva. */
  private current: SpeechSynthesisUtterance | undefined;

  constructor(private readonly synth: SpeechSynthesis | undefined = globalThis.speechSynthesis) {
    // La lista llega tarde en algunos navegadores: pedirla ya la tiene lista para el primer toque.
    this.synth?.getVoices();
  }

  /** Dice el texto; si ya estaba hablando, empieza de nuevo. */
  say(text: string): void {
    const synth = this.synth;
    if (!synth) return;
    this.stop();
    const voice = pickVoice(synth.getVoices());
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang.replace('_', '-');
    u.rate = RATE;
    u.pitch = PITCH;
    this.current = u;
    synth.speak(u);
  }

  stop(): void {
    if (!this.current) return;
    this.current = undefined;
    this.synth?.cancel();
  }
}
