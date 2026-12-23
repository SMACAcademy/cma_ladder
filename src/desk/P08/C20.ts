import type { DeskUnit } from '../types';
import { accountsUnit } from './C20.accounts';
import { basesUnit } from './C20.bases';
import { decideUnit } from './C20.decide';
import { reverseUnit } from './C20.reverse';
import { theoryUnit } from './C20.theory';

/** C20 Joint products and by-products. */
export const units: readonly DeskUnit[] = [decideUnit, reverseUnit, basesUnit, accountsUnit, theoryUnit];
