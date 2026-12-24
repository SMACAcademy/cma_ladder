/** Written questions of A74: the whole Balance Sheet with its notes, notes on capital and reserves, ageing of receivables, and theory. */
import type { DeskUnit } from '../types';
import { ageingUnit } from './A74.ageing';
import { capitalUnit } from './A74.capital';
import { sheetUnit } from './A74.sheet';
import { theoryUnit } from './A74.theory';

export const units: readonly DeskUnit[] = [sheetUnit, capitalUnit, ageingUnit, theoryUnit];
