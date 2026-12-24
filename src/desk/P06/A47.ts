import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { maximumUnit } from './A47.maximum';
import { orderUnit } from './A47.order';
import { surplusUnit } from './A47.surplus';
import { theoryUnit } from './A47.theory';

/** A47 Piecemeal distribution of cash. */
export const units: readonly DeskUnit[] = [wholeQuestion(surplusUnit), maximumUnit, wholeQuestion(orderUnit), theoryUnit];
