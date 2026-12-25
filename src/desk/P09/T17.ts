/** Written units of T17: averages and cost at one counter, the hours of a year, the size of a team, and theory. */
import type { DeskUnit } from '../types';
import { counterUnit, yearUnit } from './T17.counter';
import { teamUnit } from './T17.team';
import { theoryUnit } from './T17.theory';

export const units: readonly DeskUnit[] = [counterUnit, yearUnit, teamUnit, theoryUnit];
