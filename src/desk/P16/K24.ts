/** K24 Throughput accounting: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { chainUnit } from './K24.chain';
import { homeworkUnit } from './K24.homework';
import { stockUnit } from './K24.stock';
import { theoryUnit } from './K24.theory';
import { weekUnit } from './K24.week';

export const units: readonly DeskUnit[] = [wholeQuestion(chainUnit), homeworkUnit, stockUnit, weekUnit, theoryUnit];
