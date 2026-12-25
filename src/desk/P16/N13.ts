/** N13 The learning curve: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { batchesUnit } from './N13.batches';
import { cashUnit } from './N13.cash';
import { contractUnit } from './N13.contract';
import { gapUnit } from './N13.gap';
import { theoryUnit } from './N13.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(contractUnit), batchesUnit, gapUnit, cashUnit, theoryUnit];
