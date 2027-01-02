import { WORLD_FINALES } from '../mechanics/views';
import type { FinaleDef } from './finale';
import type { FinaleKind } from './finale-kinds';
import { hatchFinale } from './hatch-finale';
import { rainFinale } from './rain-finale';

export const FINALES: Readonly<Record<FinaleKind, FinaleDef>> = { rain: rainFinale, hatch: hatchFinale, ...WORLD_FINALES };
