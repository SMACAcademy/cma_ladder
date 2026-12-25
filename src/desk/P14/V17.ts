/** V17 Fundamental analysis: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { chainUnit } from './V17.chain';
import { lastingUnit } from './V17.lasting';
import { pairUnit } from './V17.pair';
import { viewsUnit } from './V17.views';

export const units: readonly DeskUnit[] = [chainUnit, pairUnit, lastingUnit, viewsUnit];
