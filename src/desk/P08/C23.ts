import type { DeskUnit } from '../types';
import { cvpUnit, twoYearsUnit } from './C23.cvp';
import { chartUnit, mixUnit } from './C23.mix';

/** C23 Cost, volume and profit; margin of safety. */
export const units: readonly DeskUnit[] = [cvpUnit, twoYearsUnit, mixUnit, chartUnit];
