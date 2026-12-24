import type { DeskUnit } from '../types';
import { alwaysUnit, clausesUnit, scopeUnit } from './U18.theory';

/** U18 Reporting under the Companies Act, and CARO. */
export const units: readonly DeskUnit[] = [scopeUnit, clausesUnit, alwaysUnit];
