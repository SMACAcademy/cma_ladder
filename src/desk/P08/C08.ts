import type { DeskUnit } from '../types';
import { averageUnit, fifoUnit } from './C08.ledger';
import { purchaseUnit } from './C08.purchase';
import { theoryUnit } from './C08.theory';

/** C08 Material: issue prices, stock checks and losses. */
export const units: readonly DeskUnit[] = [purchaseUnit, fifoUnit, averageUnit, theoryUnit];
