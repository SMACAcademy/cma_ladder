import type { DeskUnit } from '../types';
import { claimsUnit } from './A81.claims';
import { companyUnit } from './A81.company';
import { fireUnit } from './A81.fire';
import { reserveUnit } from './A81.reserve';
import { theoryUnit } from './A81.theory';

/** A81 Accounts of a general insurance company. */
export const units: readonly DeskUnit[] = [fireUnit, claimsUnit, companyUnit, theoryUnit, reserveUnit];
