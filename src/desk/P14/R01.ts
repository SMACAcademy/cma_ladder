/** R01 Financial risks, their management and value at risk: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { deskUnit } from './R01.desk';
import { loansUnit } from './R01.loans';
import { theoryUnit } from './R01.theory';

export const units: readonly DeskUnit[] = [deskUnit, loansUnit, theoryUnit];
