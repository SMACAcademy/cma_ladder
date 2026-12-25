/** Written units of S03: a change that has stalled, the goals of one employee, and the leading of a large change. */
import type { DeskUnit } from '../types';
import { changeUnit } from './S03.change';
import { goalsUnit } from './S03.goals';
import { leadUnit } from './S03.lead';

export const units: readonly DeskUnit[] = [changeUnit, goalsUnit, leadUnit];
