import type { DeskUnit } from '../types';
import { approachesUnit } from './F29.approaches';
import { arbitrageUnit } from './F29.arbitrage';
import { taxedUnit } from './F29.taxed';

/** F29 Capital structure theories. */
export const units: readonly DeskUnit[] = [approachesUnit, arbitrageUnit, taxedUnit];
