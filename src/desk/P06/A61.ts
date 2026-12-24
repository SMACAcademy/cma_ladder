/** Written questions of A61: a forward contract, a dollar loan with the option, and a foreign operation. */
import type { DeskUnit } from '../types';
import { contractUnit } from './A61.contract';
import { loanUnit } from './A61.loan';
import { operationUnit } from './A61.operation';

export const units: readonly DeskUnit[] = [contractUnit, loanUnit, operationUnit];
