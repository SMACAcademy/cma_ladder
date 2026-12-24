/** Written units of C47: economic value added from first figures, research as an investment, a balanced scorecard for a firm, and the profit behind the financial leverage. */
import type { DeskUnit } from '../types';
import { scorecardUnit } from './C47.theory';
import { evaUnit, leverageUnit, researchUnit } from './C47.value';

export const units: readonly DeskUnit[] = [evaUnit, researchUnit, scorecardUnit, leverageUnit];
