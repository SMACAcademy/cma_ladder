/** R06 Put-call parity and the binomial tree: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { earlyUnit } from './R06.early';
import { onceUnit } from './R06.once';
import { theoryUnit } from './R06.theory';
import { wholeUnit } from './R06.whole';

export const units: readonly DeskUnit[] = [wholeUnit, onceUnit, earlyUnit, theoryUnit];
