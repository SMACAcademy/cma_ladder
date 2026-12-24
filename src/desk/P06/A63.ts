/** Written questions of A63: a specific loan with general loans, a dollar loan, and a park built in parts with breaks in the work. */
import type { DeskUnit } from '../types';
import { dollarUnit } from './A63.dollar';
import { hospitalUnit } from './A63.hospital';
import { parkUnit } from './A63.park';

export const units: readonly DeskUnit[] = [hospitalUnit, dollarUnit, parkUnit];
