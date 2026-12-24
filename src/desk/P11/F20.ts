import type { DeskUnit } from '../types';
import { appraisalUnit } from './F20.appraisal';
import { reinvestUnit } from './F20.reinvest';
import { stagesUnit } from './F20.stages';

/** F20 NPV, IRR, profitability index and discounted payback. */
export const units: readonly DeskUnit[] = [appraisalUnit, stagesUnit, reinvestUnit];
