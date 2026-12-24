import type { DeskUnit } from '../types';
import { backwardsUnit } from './F30.backwards';
import { degreesUnit } from './F30.degrees';
import { plansUnit } from './F30.plans';

/** F30 Leverage and EBIT-EPS analysis. */
export const units: readonly DeskUnit[] = [degreesUnit, backwardsUnit, plansUnit];
