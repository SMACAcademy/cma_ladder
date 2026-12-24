import type { DeskUnit } from '../types';
import { partnersUnit } from './A40.partners';
import { traderUnit } from './A40.trader';
import { wealthUnit } from './A40.wealth';

/** A40 Incomplete records: profit from statements of affairs. */
export const units: readonly DeskUnit[] = [traderUnit, partnersUnit, wealthUnit];
