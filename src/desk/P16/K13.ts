import type { DeskUnit } from '../types';
import { betterUnit } from './K13.better';
import { marketsUnit } from './K13.markets';
import { roomsUnit } from './K13.rooms';
import { shopUnit } from './K13.shop';
import { theoryUnit } from './K13.theory';

/** K13 Pricing strategies. */
export const units: readonly DeskUnit[] = [marketsUnit, roomsUnit, shopUnit, betterUnit, theoryUnit];
