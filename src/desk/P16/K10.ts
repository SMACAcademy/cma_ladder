import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { hotelUnit } from './K10.hotel';
import { partsUnit } from './K10.parts';
import { roomsUnit } from './K10.rooms';
import { vansUnit } from './K10.vans';

/** K10 Make or buy, outsourcing and special orders. */
export const units: readonly DeskUnit[] = [wholeQuestion(partsUnit), roomsUnit, wholeQuestion(vansUnit), hotelUnit];
