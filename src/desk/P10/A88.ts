import type { DeskUnit } from '../types';
import { claimUnit } from './A88.claim';
import { closingUnit } from './A88.closing';
import { theoryUnit } from './A88.theory';
import { warrantyUnit } from './A88.warranty';

/** A88 Provisions and contingencies: Ind AS 37 and AS 29. */
export const units: readonly DeskUnit[] = [warrantyUnit, claimUnit, closingUnit, theoryUnit];
