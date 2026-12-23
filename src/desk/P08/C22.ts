import type { DeskUnit } from '../types';
import { onePeriodUnit, redraftUnit, twoYearsUnit } from './C22.statements';
import { theoryUnit } from './C22.theory';

/** C22 Marginal and absorption costing. */
export const units: readonly DeskUnit[] = [onePeriodUnit, twoYearsUnit, redraftUnit, theoryUnit];
