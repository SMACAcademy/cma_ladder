/** K02 Cost control and cost reduction: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { planUnit } from './K02.plan';
import { theoryUnit } from './K02.theory';
import { yearUnit } from './K02.year';

export const units: readonly DeskUnit[] = [wholeQuestion(planUnit), yearUnit, theoryUnit];
