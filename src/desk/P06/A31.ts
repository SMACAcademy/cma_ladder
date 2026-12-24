/** Written questions of A31: two reconciliations with an amended cash book, a three-column cash book, and petty cash. */
import type { DeskUnit } from '../types';
import { cashBookUnit } from './A31.cashBook';
import { pettyUnit } from './A31.petty';
import { debitUnit, overdraftUnit } from './A31.reconcile';

export const units: readonly DeskUnit[] = [debitUnit, overdraftUnit, cashBookUnit, pettyUnit];
