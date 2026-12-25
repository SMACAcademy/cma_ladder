/** V15 Cross-border leases, and sale and lease back: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { dollarUnit } from './V15.dollar';
import { theoryUnit } from './V15.theory';
import { wholeUnit } from './V15.whole';

export const units: readonly DeskUnit[] = [wholeUnit, dollarUnit, theoryUnit];
