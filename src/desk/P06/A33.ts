/** Written questions of A33: machinery over two years, a truck lost, changes under AS 10, and a sinking fund. */
import type { DeskUnit } from '../types';
import { changesUnit } from './A33.changes';
import { machineryUnit } from './A33.machinery';
import { sinkingFundUnit } from './A33.sinkingFund';
import { trucksUnit } from './A33.trucks';

export const units: readonly DeskUnit[] = [machineryUnit, trucksUnit, changesUnit, sinkingFundUnit];
