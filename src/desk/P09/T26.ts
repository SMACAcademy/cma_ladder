import type { DeskUnit } from '../types';
import { networkUnit } from './T26.network';
import { twoPathsUnit } from './T26.paths';
import { penaltyUnit } from './T26.penalty';

/** T26 PERT: three estimates and chances. */
export const units: readonly DeskUnit[] = [networkUnit, penaltyUnit, twoPathsUnit];
