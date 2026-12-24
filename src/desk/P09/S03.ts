/** Written units of S03: a change that has stalled, and the goals of one employee. */
import type { DeskUnit } from '../types';
import { changeUnit } from './S03.change';
import { goalsUnit } from './S03.goals';

export const units: readonly DeskUnit[] = [changeUnit, goalsUnit];
