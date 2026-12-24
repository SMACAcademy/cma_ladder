/** Written questions of A77: a whole statement, plant accounts and the investing group, the direct method, and theory. */
import type { DeskUnit } from '../types';
import { directUnit } from './A77.direct';
import { plantUnit } from './A77.plant';
import { statementUnit } from './A77.statement';
import { theoryUnit } from './A77.theory';

export const units: readonly DeskUnit[] = [statementUnit, plantUnit, directUnit, theoryUnit];
