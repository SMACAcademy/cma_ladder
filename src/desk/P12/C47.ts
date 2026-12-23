/** Written units of C47: economic value added from first figures, research as an investment, and a balanced scorecard for a firm. */
import type { DeskUnit } from '../types';
import { scorecardUnit } from './C47.theory';
import { evaUnit, researchUnit } from './C47.value';

export const units: readonly DeskUnit[] = [evaUnit, researchUnit, scorecardUnit];
