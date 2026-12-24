import type { DeskUnit } from '../types';
import { commonUnit } from './F09.common';
import { comparativeUnit } from './F09.comparative';
import { trendUnit } from './F09.trend';

/** F09 Comparative and common-size statements, and trends. */
export const units: readonly DeskUnit[] = [comparativeUnit, commonUnit, trendUnit];
