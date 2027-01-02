/**
 * Audios de la voz de Lalo (`public/assets/voice/`), hechos con `scripts/voz-de-lalo/generar.py`. El nombre sale
 * del texto: si una frase cambia, su audio viejo deja de usarse y nunca se oye otra cosa.
 */

/** Hash FNV-1a de 32 bits del texto en UTF-8. `generar.py` calcula el mismo. */
export function clipId(text: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(text)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

export function clipUrl(text: string): string {
  return `assets/voice/${clipId(text)}.mp3`;
}

/** Baja y prepara el audio de una frase; `null` si no tiene o no se puede. */
export async function loadClip(ctx: BaseAudioContext, text: string): Promise<AudioBuffer | null> {
  try {
    // Firebase guarda los mp3 un año: se pregunta si ha cambiado, por si antes no existía o se ha rehecho.
    const res = await fetch(clipUrl(text), { cache: 'no-cache' });
    // Firebase y Vite contestan con la página del juego cuando un archivo no existe.
    if (!res.ok || !res.headers.get('content-type')?.startsWith('audio/')) return null;
    return await ctx.decodeAudioData(await res.arrayBuffer());
  } catch {
    return null;
  }
}
