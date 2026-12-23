import type { DeskUnit } from '../types';
import { finalAccountsUnit } from './C17.finalAccounts';
import { journalUnit, ledgerUnit } from './C17.ledger';
import { theoryUnit } from './C17.theory';

/** C17 Integrated accounts. */
export const units: readonly DeskUnit[] = [ledgerUnit, journalUnit, finalAccountsUnit, theoryUnit];
