/** K22 Activity based budgeting, customers and responsibility: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { plansUnit } from './K22.plans';
import { rankingUnit } from './K22.ranking';
import { reportUnit } from './K22.report';
import { theoryUnit } from './K22.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(plansUnit), rankingUnit, reportUnit, theoryUnit];
