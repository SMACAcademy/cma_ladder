/** Written units of S04: building a balanced scorecard, a scorecard that does not work, and the four perspectives with their purpose. */
import type { DeskUnit } from '../types';
import { buildUnit } from './S04.build';
import { useUnit } from './S04.use';
import { viewsUnit } from './S04.views';

export const units: readonly DeskUnit[] = [buildUnit, useUnit, viewsUnit];
