/** Written questions of A64: the tax of one year with its entries, a machine under a changed rate, and losses carried forward. */
import type { DeskUnit } from '../types';
import { lossesUnit } from './A64.losses';
import { machineUnit } from './A64.machine';
import { yearUnit } from './A64.year';

export const units: readonly DeskUnit[] = [yearUnit, machineUnit, lossesUnit];
