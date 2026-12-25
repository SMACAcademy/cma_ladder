/** K25 Backflush accounting: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { countUnit } from './K25.count';
import { plantsUnit } from './K25.plants';
import { pointsUnit } from './K25.points';
import { theoryUnit } from './K25.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(pointsUnit), countUnit, plantsUnit, theoryUnit];
