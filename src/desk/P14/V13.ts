/** V13 Lease or buy: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { resaleUnit } from './V13.resale';
import { sheetUnit } from './V13.sheet';
import { theoryUnit } from './V13.theory';
import { wholeUnit } from './V13.whole';

export const units: readonly DeskUnit[] = [wholeUnit, sheetUnit, resaleUnit, theoryUnit];
