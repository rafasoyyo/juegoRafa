/** Palabras de dos sílabas, ya partidas y con su dibujo, para las pruebas de leer de los niveles 9 y 10. */

import type { Reading } from '../../words';
import { things } from './choice';

export interface SplitWord {
  syllables: readonly [string, string];
  picture: Reading['picture'];
}

export const SPLIT_WORDS: readonly SplitWord[] = [
  { syllables: ['CA', 'SA'], picture: things('casa') },
  { syllables: ['MA', 'NO'], picture: things('mano') },
  { syllables: ['O', 'JO'], picture: things('ojo') },
  { syllables: ['BAR', 'CA'], picture: things('barca') },
  { syllables: ['JUN', 'CO'], picture: things('junco') },
  { syllables: ['MO', 'NO'], picture: { type: 'egipto-word-picture', of: 'mono' } },
  { syllables: ['MAN', 'TA'], picture: { type: 'egipto-word-picture', of: 'manta' } },
  { syllables: ['PI', 'NO'], picture: { type: 'landmark', id: 'pine' } },
  { syllables: ['FRE', 'SA'], picture: { type: 'weight', id: 'berry' } },
];
