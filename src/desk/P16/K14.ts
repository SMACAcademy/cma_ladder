import type { DeskUnit } from '../types';
import { demandUnit } from './K14.demand';
import { quoteUnit, rulesUnit } from './K14.rules';
import { serviceUnit } from './K14.service';
import { theoryUnit } from './K14.theory';

/** K14 Transfer pricing: methods and the general rule. */
export const units: readonly DeskUnit[] = [rulesUnit, demandUnit, quoteUnit, serviceUnit, theoryUnit];
