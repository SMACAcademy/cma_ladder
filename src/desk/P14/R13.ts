/** R13 Foreign exchange market and quotations: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { cardUnit } from './R13.card';
import { dayUnit } from './R13.day';
import { theoryUnit } from './R13.theory';
import { traderUnit } from './R13.trader';

export const units: readonly DeskUnit[] = [dayUnit, traderUnit, cardUnit, theoryUnit];
