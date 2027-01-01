/**
 * Junta las altas de los mundos 4 en adelante (spec `world-isolation`). No se toca al trabajar en un mundo: cada uno rellena los
 * archivos de su carpeta `mundo-N/`, que ya están aquí.
 */

import * as m4 from './mundo-4/kinds';
import * as m5 from './mundo-5/kinds';
import * as m6 from './mundo-6/kinds';
import * as m7 from './mundo-7/kinds';
import * as m8 from './mundo-8/kinds';
import * as m9 from './mundo-9/kinds';
import * as m10 from './mundo-10/kinds';
import * as m11 from './mundo-11/kinds';
import * as m12 from './mundo-12/kinds';

export const WORLD_QUIZ_KINDS = [
  ...m4.QUIZ_KINDS,
  ...m5.QUIZ_KINDS,
  ...m6.QUIZ_KINDS,
  ...m7.QUIZ_KINDS,
  ...m8.QUIZ_KINDS,
  ...m9.QUIZ_KINDS,
  ...m10.QUIZ_KINDS,
  ...m11.QUIZ_KINDS,
  ...m12.QUIZ_KINDS,
] as const;

export type WorldVisual = m4.Visual | m5.Visual | m6.Visual | m7.Visual | m8.Visual | m9.Visual | m10.Visual | m11.Visual | m12.Visual;
export type WorldScene = m4.Scene | m5.Scene | m6.Scene | m7.Scene | m8.Scene | m9.Scene | m10.Scene | m11.Scene | m12.Scene;
export type WorldHint = m4.Hint | m5.Hint | m6.Hint | m7.Hint | m8.Hint | m9.Hint | m10.Hint | m11.Hint | m12.Hint;

export const WORLD_VISUAL_KEYS: { readonly [K in WorldVisual['type']]: (v: Extract<WorldVisual, { type: K }>) => string } = {
  ...m4.VISUAL_KEYS,
  ...m5.VISUAL_KEYS,
  ...m6.VISUAL_KEYS,
  ...m7.VISUAL_KEYS,
  ...m8.VISUAL_KEYS,
  ...m9.VISUAL_KEYS,
  ...m10.VISUAL_KEYS,
  ...m11.VISUAL_KEYS,
  ...m12.VISUAL_KEYS,
};
