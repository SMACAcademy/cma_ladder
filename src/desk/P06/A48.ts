import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { absorbUnit } from './A48.absorb';
import { closingUnit, openingUnit } from './A48.merger';
import { theoryUnit } from './A48.theory';

/** A48 Amalgamation of firms. */
export const units: readonly DeskUnit[] = [closingUnit, wholeQuestion(absorbUnit), wholeQuestion(openingUnit), theoryUnit];
