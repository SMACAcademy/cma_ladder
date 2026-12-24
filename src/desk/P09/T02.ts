import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { causeUnit } from './T02.cause';
import { centredUnit } from './T02.centred';
import { errorsUnit } from './T02.errors';
import { monthsUnit } from './T02.months';
import { seasonsUnit } from './T02.seasons';
import { theoryUnit } from './T02.theory';

/** T02 Demand forecasting. */
export const units: readonly DeskUnit[] = [monthsUnit, seasonsUnit, errorsUnit, theoryUnit, wholeQuestion(centredUnit), causeUnit];
