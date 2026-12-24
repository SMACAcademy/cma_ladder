/** Written units of N08: odds and a season, a whole wage dispute, two games by graph, and a larger game as a linear programme. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { columnsUnit, rowsUnit } from './N08.graph';
import { programmeUnit } from './N08.programme';
import { seasonUnit } from './N08.season';
import { wagesUnit } from './N08.wages';

export const units: readonly DeskUnit[] = [seasonUnit, wholeQuestion(wagesUnit), rowsUnit, columnsUnit, programmeUnit];
