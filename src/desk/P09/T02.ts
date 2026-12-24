import type { DeskUnit } from '../types';
import { errorsUnit } from './T02.errors';
import { monthsUnit } from './T02.months';
import { seasonsUnit } from './T02.seasons';
import { theoryUnit } from './T02.theory';

/** T02 Demand forecasting. */
export const units: readonly DeskUnit[] = [monthsUnit, seasonsUnit, errorsUnit, theoryUnit];
