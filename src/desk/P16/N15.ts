/** Written units of N15: a whole question on two linked goods, one order for two plants, a budget for two media, and the cheapest mix of hours. */
import type { DeskUnit } from '../types';
import { goodsUnit } from './N15.goods';
import { mediaUnit } from './N15.media';
import { mixUnit } from './N15.mix';
import { plantsUnit } from './N15.plants';

export const units: readonly DeskUnit[] = [goodsUnit, plantsUnit, mediaUnit, mixUnit];
