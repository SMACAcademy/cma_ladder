import type { DeskUnit } from '../types';
import { aimsUnit } from './F01.aims';
import { plansUnit } from './F01.plans';

/** F01 Financial management: goals, functions and the finance head. */
export const units: readonly DeskUnit[] = [aimsUnit, plansUnit];
