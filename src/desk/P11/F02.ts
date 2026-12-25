import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { loanUnit } from './F02.loan';
import { offersUnit } from './F02.offers';
import { pensionUnit } from './F02.pension';

/** F02 Time value of money, and growth rates. */
export const units: readonly DeskUnit[] = [wholeQuestion(loanUnit), pensionUnit, offersUnit];
