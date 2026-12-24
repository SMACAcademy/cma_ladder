import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { monthUnit } from './K28.month';
import { requestsUnit } from './K28.requests';
import { dollarUnit, marketUnit } from './K28.trade';

/** K28 Planning and operating variances. */
export const units: readonly DeskUnit[] = [wholeQuestion(monthUnit), marketUnit, dollarUnit, requestsUnit];
