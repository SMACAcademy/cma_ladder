import type { DeskUnit } from '../types';
import { underAbsorbedUnit } from './C12.difference';
import { blanketUnit, machineHourUnit } from './C12.rates';

/** C12 Absorbing overheads: rates, and over- or under-absorption. */
export const units: readonly DeskUnit[] = [machineHourUnit, blanketUnit, underAbsorbedUnit];
