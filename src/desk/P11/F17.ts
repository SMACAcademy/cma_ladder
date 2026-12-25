import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { bandsUnit } from './F17.bands';
import { loanUnit } from './F17.loan';
import { weightsUnit } from './F17.weights';
import { wholeUnit } from './F17.whole';

/** F17 Weighted average and marginal cost of capital. The fourth unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [weightsUnit, bandsUnit, loanUnit, wholeQuestion(wholeUnit)];
