import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { lotsUnit } from './T06.lots';
import { theoryUnit } from './T06.theory';
import { treeUnit } from './T06.tree';
import { weeksUnit } from './T06.weeks';

/** T06 Material requirements and manufacturing resource planning. */
export const units: readonly DeskUnit[] = [wholeQuestion(weeksUnit), treeUnit, lotsUnit, theoryUnit];
