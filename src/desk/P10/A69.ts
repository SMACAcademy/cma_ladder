import type { DeskUnit } from '../types';
import { bonusUnit } from './A69.bonus';
import { fewestUnit } from './A69.fewest';
import { sheetUnit } from './A69.sheet';
import { theoryUnit } from './A69.theory';

/** A69 Redemption of preference shares. */
export const units: readonly DeskUnit[] = [sheetUnit, fewestUnit, bonusUnit, theoryUnit];
