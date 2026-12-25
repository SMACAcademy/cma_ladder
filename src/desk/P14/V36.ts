/** V36 Timing, selection, style and portfolio revision: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { plansUnit } from './V36.plans';
import { switchUnit } from './V36.switches';
import { theoryUnit } from './V36.theory';
import { wholeUnit } from './V36.whole';

export const units: readonly DeskUnit[] = [wholeUnit, plansUnit, switchUnit, theoryUnit];
