import type { DeskUnit } from '../types';
import { columnsUnit, transfersUnit } from './A54.columns';
import { commissionUnit, partnersUnit, unitsUnit } from './A54.sharing';

/** A54 Departmental accounts and transfers between departments. */
export const units: readonly DeskUnit[] = [columnsUnit, transfersUnit, commissionUnit, unitsUnit, partnersUnit];
