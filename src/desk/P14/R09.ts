/** R09 Forward rate agreements and interest rate futures: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { bondsUnit } from './R09.bonds';
import { quotesUnit } from './R09.quotes';
import { theoryUnit } from './R09.theory';
import { wholeUnit } from './R09.whole';

export const units: readonly DeskUnit[] = [wholeUnit, quotesUnit, bondsUnit, theoryUnit];
