/** K23 Just in time and its measures: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { buyingUnit } from './K23.buying';
import { changeUnit } from './K23.change';
import { seasonUnit } from './K23.season';
import { theoryUnit } from './K23.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(changeUnit), buyingUnit, seasonUnit, theoryUnit];
