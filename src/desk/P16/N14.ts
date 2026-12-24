/** Written units of N14: a whole question on a plant that is too small, an order size with a full store, a duty or a fee, and advertising. */
import type { DeskUnit } from '../types';
import { advertsUnit } from './N14.adverts';
import { dutyUnit } from './N14.duty';
import { lotUnit } from './N14.lot';
import { plantUnit } from './N14.plant';

export const units: readonly DeskUnit[] = [plantUnit, lotUnit, dutyUnit, advertsUnit];
