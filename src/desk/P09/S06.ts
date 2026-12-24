/** Written units of S06: a PESTEL analysis from four changes, and the characteristics of the environment. */
import type { DeskUnit } from '../types';
import { scanUnit } from './S06.scan';
import { surroundingsUnit } from './S06.surroundings';

export const units: readonly DeskUnit[] = [scanUnit, surroundingsUnit];
