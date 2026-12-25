/** R18 Transaction exposure, choosing the hedge: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { earlyUnit } from './R18.early';
import { nettingUnit } from './R18.netting';
import { theoryUnit } from './R18.theory';
import { wholeUnit } from './R18.whole';

export const units: readonly DeskUnit[] = [wholeUnit, earlyUnit, nettingUnit, theoryUnit];
