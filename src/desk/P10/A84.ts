import type { DeskUnit } from '../types';
import { itemsUnit } from './A84.items';
import { purchaseUnit } from './A84.purchase';
import { theoryUnit } from './A84.theory';
import { yearUnit } from './A84.year';

/** A84 Inventories: Ind AS 2 and AS 2. */
export const units: readonly DeskUnit[] = [yearUnit, itemsUnit, purchaseUnit, theoryUnit];
