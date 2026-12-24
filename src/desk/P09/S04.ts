/** Written units of S04: building a balanced scorecard, and a scorecard that does not work. */
import type { DeskUnit } from '../types';
import { buildUnit } from './S04.build';
import { useUnit } from './S04.use';

export const units: readonly DeskUnit[] = [buildUnit, useUnit];
