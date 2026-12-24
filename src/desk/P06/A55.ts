import type { DeskUnit } from '../types';
import { slowUnit, valuedUnit } from './A55.estimate';
import { firesUnit, recordsUnit } from './A55.records';

/** A55 Insurance claim for loss of stock. */
export const units: readonly DeskUnit[] = [valuedUnit, slowUnit, recordsUnit, firesUnit];
