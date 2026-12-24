import type { DeskUnit } from '../types';
import { marginUnit, marketUnit, valueUnit } from './C42.sales';

/** C42 Sales variances: value and margin. */
export const units: readonly DeskUnit[] = [valueUnit, marginUnit, marketUnit];
