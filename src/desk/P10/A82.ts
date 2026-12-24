import type { DeskUnit } from '../types';
import { accountsUnit } from './A82.accounts';
import { fundUnit } from './A82.fund';
import { theoryUnit } from './A82.theory';
import { valuationUnit } from './A82.valuation';

/** A82 Accounts of a life insurance company. */
export const units: readonly DeskUnit[] = [fundUnit, valuationUnit, accountsUnit, theoryUnit];
