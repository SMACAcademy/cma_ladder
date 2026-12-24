/** K32 Reconciling actual, standard and budgeted profit: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { agreeUnit } from './K32.agree';
import { backUnit } from './K32.back';
import { threeUnit } from './K32.three';
import { yearsUnit } from './K32.years';

export const units: readonly DeskUnit[] = [wholeQuestion(yearsUnit), threeUnit, backUnit, agreeUnit];
