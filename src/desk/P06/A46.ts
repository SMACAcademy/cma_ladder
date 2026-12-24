import type { DeskUnit } from '../types';
import { allUnit } from './A46.allInsolvent';
import { insolventUnit, partnersUnit } from './A46.closing';
import { theoryUnit } from './A46.theory';

/** A46 Dissolution of a firm, and insolvency of partners. */
export const units: readonly DeskUnit[] = [partnersUnit, insolventUnit, allUnit, theoryUnit];
