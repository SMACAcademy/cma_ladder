/** Written units of N05: overtime and an outside offer, the price of a promise, two best plans, and a plan over three months. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { choiceUnit } from './N05.choice';
import { monthsUnit } from './N05.months';
import { overtimeUnit } from './N05.overtime';
import { promiseUnit } from './N05.promise';

export const units: readonly DeskUnit[] = [wholeQuestion(overtimeUnit), promiseUnit, choiceUnit, monthsUnit];
