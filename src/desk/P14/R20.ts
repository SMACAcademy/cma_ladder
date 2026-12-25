/** R20 Translation and operating exposure: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { priceUnit } from './R20.price';
import { rivalUnit } from './R20.rival';
import { theoryUnit } from './R20.theory';
import { wholeUnit } from './R20.whole';

export const units: readonly DeskUnit[] = [wholeUnit, priceUnit, rivalUnit, theoryUnit];
