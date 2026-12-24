/** Written questions of A30: a wrong trial balance that agrees, a month from opening entry to trial balance, and the year end. */
import type { DeskUnit } from '../types';
import { adjustUnit } from './A30.adjust';
import { monthUnit } from './A30.month';
import { redraftUnit } from './A30.redraft';

export const units: readonly DeskUnit[] = [redraftUnit, monthUnit, adjustUnit];
