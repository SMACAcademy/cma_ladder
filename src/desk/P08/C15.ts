import type { DeskUnit } from '../types';
import { accountsUnit, journalUnit } from './C15.ledger';
import { missingUnit } from './C15.missing';

/** C15 Cost ledgers and control accounts. */
export const units: readonly DeskUnit[] = [accountsUnit, journalUnit, missingUnit];
