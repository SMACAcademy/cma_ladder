/** Written units of T27: three ways of dealing with breakdowns, two machines compared by failures and repairs, and theory. */
import type { DeskUnit } from '../types';
import { offerUnit } from './T27.offers';
import { theoryUnit } from './T27.theory';
import { waysUnit } from './T27.ways';

export const units: readonly DeskUnit[] = [waysUnit, offerUnit, theoryUnit];
