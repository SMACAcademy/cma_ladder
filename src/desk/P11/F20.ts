import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { appraisalUnit } from './F20.appraisal';
import { reinvestUnit } from './F20.reinvest';
import { stagesUnit } from './F20.stages';
import { wholeUnit } from './F20.whole';

/** F20 NPV, IRR, profitability index and discounted payback. The fourth unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [appraisalUnit, stagesUnit, reinvestUnit, wholeQuestion(wholeUnit)];
