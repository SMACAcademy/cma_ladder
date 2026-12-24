import type { DeskUnit } from '../types';
import { draftUnit } from './A38.draft';
import { firmUnit } from './A38.firm';
import { makerUnit } from './A38.maker';
import { traderUnit } from './A38.trader';

/** A38 Final accounts of a trader or manufacturer with adjustments. */
export const units: readonly DeskUnit[] = [traderUnit, makerUnit, draftUnit, firmUnit];
