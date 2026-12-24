/** K21 Activity based costing and management: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { deskUnit } from './K21.desk';
import { planUnit } from './K21.plan';
import { theoryUnit } from './K21.theory';
import { valueUnit } from './K21.value';

export const units: readonly DeskUnit[] = [wholeQuestion(planUnit), valueUnit, deskUnit, theoryUnit];
