import type { DeskUnit } from '../types';
import { buyingUnit } from './C36.buying';
import { cornersUnit } from './C36.corners';
import { mixUnit } from './C36.mix';

/** C36 Limiting factors and the best product mix. */
export const units: readonly DeskUnit[] = [mixUnit, buyingUnit, cornersUnit];
