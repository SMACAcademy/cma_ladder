import type { DeskUnit } from '../types';
import { directExpensesUnit } from './C11.direct';
import { equationsUnit, repeatedUnit, stepUnit } from './C11.distribution';

/** C11 Direct expenses and sharing overheads. */
export const units: readonly DeskUnit[] = [equationsUnit, repeatedUnit, stepUnit, directExpensesUnit];
