import type { DeskUnit } from '../types';
import { plansUnit } from './C09.plans';
import { schemesUnit } from './C09.schemes';
import { theoryUnit } from './C09.theory';
import { turnoverUnit } from './C09.turnover';
import { weekUnit } from './C09.week';

/** C09 Employee cost: time, wages, incentives and turnover. */
export const units: readonly DeskUnit[] = [plansUnit, schemesUnit, weekUnit, turnoverUnit, theoryUnit];
