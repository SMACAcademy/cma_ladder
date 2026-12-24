import type { DeskUnit } from '../types';
import { claimUnit } from './A44.claim';
import { cashUnit, loanUnit } from './A44.retirement';
import { theoryUnit } from './A44.theory';

/** A44 Retirement of a partner. */
export const units: readonly DeskUnit[] = [loanUnit, claimUnit, cashUnit, theoryUnit];
