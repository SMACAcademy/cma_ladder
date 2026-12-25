import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { budgetUnit } from './F21.budget';
import { groupUnit } from './F21.group';
import { livesUnit } from './F21.lives';
import { rivalsUnit } from './F21.rivals';
import { timingUnit } from './F21.timing';

/** F21 Choosing projects: conflicts, rationing, lives and hurdle rates. The fifth unit is a whole exam question of 14 marks. */
export const units: readonly DeskUnit[] = [rivalsUnit, budgetUnit, livesUnit, groupUnit, wholeQuestion(timingUnit)];
