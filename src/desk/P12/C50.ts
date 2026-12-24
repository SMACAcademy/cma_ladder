/** Written units of C50: an order for a new market, four plans, three ways of making, and theory. */
import type { DeskUnit } from '../types';
import { plansUnit, waysUnit } from './C50.plans';
import { stockUnit } from './C50.stock';
import { theoryUnit } from './C50.theory';

export const units: readonly DeskUnit[] = [stockUnit, plansUnit, waysUnit, theoryUnit];
