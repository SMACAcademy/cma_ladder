/** Written units of S14: keeping a long plan under control, a good project that is turned down, and a control system that does harm. */
import type { DeskUnit } from '../types';
import { goalsUnit } from './S14.goals';
import { guidelinesUnit } from './S14.guidelines';
import { strategyUnit } from './S14.strategy';

export const units: readonly DeskUnit[] = [strategyUnit, goalsUnit, guidelinesUnit];
