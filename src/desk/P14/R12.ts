/** R12 Raising foreign currency: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { convertibleUnit } from './R12.convertible';
import { loanUnit } from './R12.loan';
import { receiptsUnit } from './R12.receipts';
import { rulesUnit } from './R12.rules';

export const units: readonly DeskUnit[] = [loanUnit, receiptsUnit, convertibleUnit, rulesUnit];
