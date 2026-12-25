/** Written units of S06: a PESTEL analysis from four changes, the characteristics of the environment, and the factors of PESTEL with own examples. */
import type { DeskUnit } from '../types';
import { pestelUnit } from './S06.pestel';
import { scanUnit } from './S06.scan';
import { surroundingsUnit } from './S06.surroundings';

export const units: readonly DeskUnit[] = [scanUnit, surroundingsUnit, pestelUnit];
