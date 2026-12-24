/** Written questions of A73: the whole statement with its notes, tax accounts, managerial remuneration, and theory. */
import type { DeskUnit } from '../types';
import { directorsUnit } from './A73.directors';
import { statementUnit } from './A73.statement';
import { taxUnit } from './A73.tax';
import { theoryUnit } from './A73.theory';

export const units: readonly DeskUnit[] = [statementUnit, taxUnit, directorsUnit, theoryUnit];
