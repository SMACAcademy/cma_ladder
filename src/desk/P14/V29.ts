/** V29 Diversification: naive and Markowitz: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { basketsUnit } from './V29.baskets';
import { mixesUnit } from './V29.mixes';
import { officersUnit } from './V29.officers';
import { threeUnit } from './V29.three';

export const units: readonly DeskUnit[] = [mixesUnit, basketsUnit, threeUnit, officersUnit];
