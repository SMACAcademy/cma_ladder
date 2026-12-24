import type { DeskUnit } from '../types';
import { businessUnit } from './A70.business';
import { interestUnit } from './A70.interest';
import { issuesUnit } from './A70.issues';
import { lossUnit } from './A70.loss';
import { theoryUnit } from './A70.theory';

/** A70 Debentures: every kind of issue, interest and discount. */
export const units: readonly DeskUnit[] = [issuesUnit, businessUnit, interestUnit, lossUnit, theoryUnit];
