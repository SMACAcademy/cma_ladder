/** Written questions of A34: two provisions over two years, a year end with late facts, and bad debts found from the debtors. */
import type { DeskUnit } from '../types';
import { recoveryUnit } from './A34.recovery';
import { twoYearsUnit } from './A34.twoYears';
import { yearEndUnit } from './A34.yearEnd';

export const units: readonly DeskUnit[] = [twoYearsUnit, yearEndUnit, recoveryUnit];
