/** Written units of S07: the five forces in a trade, and the value chain of a firm. */
import type { DeskUnit } from '../types';
import { chainUnit } from './S07.chain';
import { forcesUnit } from './S07.forces';

export const units: readonly DeskUnit[] = [forcesUnit, chainUnit];
