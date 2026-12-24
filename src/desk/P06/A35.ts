import type { DeskUnit } from '../types';
import { failsUnit, friendsUnit } from './A35.friends';
import { billsYearUnit, renewalUnit } from './A35.trade';

/** A35 Bills of exchange: renewal, retirement, accommodation and insolvency. */
export const units: readonly DeskUnit[] = [renewalUnit, friendsUnit, billsYearUnit, failsUnit];
