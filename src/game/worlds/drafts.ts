/**
 * Si se pueden abrir los mundos en construcción (`gate.devOnly`): con `npm run dev` y en las previews, que se
 * compilan con `VITE_DRAFT_WORLDS=1`. En el juego publicado, nunca.
 */
export function draftsOpen(env: { DEV: boolean; VITE_DRAFT_WORLDS?: string }): boolean {
  return env.DEV || env.VITE_DRAFT_WORLDS === '1';
}

export const DRAFTS_OPEN = draftsOpen(import.meta.env);
