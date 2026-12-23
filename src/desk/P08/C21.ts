import type { DeskUnit } from '../types';
import { busUnit } from './C21.bus';
import { goodsUnit } from './C21.goods';
import { hospitalUnit } from './C21.hospital';
import { hotelUnit } from './C21.hotel';
import { theoryUnit } from './C21.theory';

/** C21 Operating costing: transport, hotels and healthcare. */
export const units: readonly DeskUnit[] = [goodsUnit, busUnit, hotelUnit, hospitalUnit, theoryUnit];
