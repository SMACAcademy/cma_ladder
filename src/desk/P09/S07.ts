/** Written units of S07: the five forces in a trade, the value chain of a firm, and barriers to entry. */
import type { DeskUnit } from '../types';
import { chainUnit } from './S07.chain';
import { entryUnit } from './S07.entry';
import { forcesUnit } from './S07.forces';

export const units: readonly DeskUnit[] = [forcesUnit, chainUnit, entryUnit];
