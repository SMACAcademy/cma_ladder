import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { bidUnit } from './N11.bid';
import { datesUnit } from './N11.dates';
import { helpUnit } from './N11.help';
import { reviewUnit } from './N11.review';
export const units: readonly DeskUnit[] = [wholeQuestion(datesUnit), bidUnit, helpUnit, reviewUnit];
