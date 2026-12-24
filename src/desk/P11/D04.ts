import type { DeskUnit } from '../types';
import { cleaningUnit } from './D04.theory';
import { vouchersUnit } from './D04.vouchers';

/** D04 Data cleaning and validation. */
export const units: readonly DeskUnit[] = [vouchersUnit, cleaningUnit];
