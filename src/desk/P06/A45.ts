import type { DeskUnit } from '../types';
import { estateUnit } from './A45.estate';
import { policyUnit, sheetUnit } from './A45.policy';
import { theoryUnit } from './A45.theory';

/** A45 Death of a partner, and joint life policy. */
export const units: readonly DeskUnit[] = [estateUnit, policyUnit, sheetUnit, theoryUnit];
