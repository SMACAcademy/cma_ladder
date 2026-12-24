/** K06 Cost of quality: written questions. Only this file is picked up by the catalogue. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { levelUnit } from './K06.level';
import { partsUnit } from './K06.parts';
import { plansUnit } from './K06.plans';
import { reportUnit } from './K06.report';
import { yearUnit } from './K06.year';

export const units: readonly DeskUnit[] = [wholeQuestion(reportUnit), plansUnit, partsUnit, levelUnit, yearUnit];
