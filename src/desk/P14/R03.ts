/** R03 Hedging with futures: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { betaUnit } from './R03.beta';
import { fundUnit } from './R03.fund';
import { goodsUnit } from './R03.goods';
import { theoryUnit } from './R03.theory';

export const units: readonly DeskUnit[] = [fundUnit, goodsUnit, betaUnit, theoryUnit];
