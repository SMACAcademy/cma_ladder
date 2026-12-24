import type { DeskUnit } from '../types';
import { creditUnit } from './A86.credit';
import { gratuityUnit } from './A86.gratuity';
import { theoryUnit } from './A86.theory';
import { bothUnit } from './A86.both';
import { codesUnit } from './A86.codes';

/** A86 Employee benefits: Ind AS 19 and AS 15. */
export const units: readonly DeskUnit[] = [gratuityUnit, bothUnit, creditUnit, theoryUnit, codesUnit];
