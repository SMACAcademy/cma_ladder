import type { DeskUnit } from '../types';
import { commonUnit } from './F09.common';
import { comparativeUnit } from './F09.comparative';
import { missingUnit } from './F09.missing';
import { trendUnit } from './F09.trend';

/** F09 Comparative and common-size statements, and trends. */
export const units: readonly DeskUnit[] = [comparativeUnit, commonUnit, trendUnit, missingUnit];
