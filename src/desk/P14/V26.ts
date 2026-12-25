/** V26 Judging a mutual fund: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { feeUnit } from './V26.fee';
import { theoryUnit } from './V26.theory';
import { valuesUnit } from './V26.values';
import { wholeUnit } from './V26.whole';

export const units: readonly DeskUnit[] = [wholeUnit, feeUnit, valuesUnit, theoryUnit];
