import type { DeskUnit } from '../types';
import { blendUnit } from './T12.blend';
import { mixUnit } from './T12.mix';
import { pricesUnit } from './T12.prices';
import { theoryUnit } from './T12.theory';

/** T12 Linear programming by graph. */
export const units: readonly DeskUnit[] = [mixUnit, blendUnit, pricesUnit, theoryUnit];
