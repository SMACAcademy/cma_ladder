import type { DeskUnit } from '../types';
import { invoiceUnit, secondYearUnit } from './A36.invoice';
import { agentUnit, theftUnit } from './A36.parties';

/** A36 Consignment: invoice price, losses and commission. */
export const units: readonly DeskUnit[] = [invoiceUnit, theftUnit, agentUnit, secondYearUnit];
