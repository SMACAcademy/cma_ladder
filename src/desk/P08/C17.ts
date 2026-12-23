import type { DeskUnit } from '../types';
import { finalAccountsUnit } from './C17.finalAccounts';
import { journalUnit, ledgerUnit } from './C17.ledger';

/** C17 Integrated accounts. */
export const units: readonly DeskUnit[] = [ledgerUnit, journalUnit, finalAccountsUnit];
