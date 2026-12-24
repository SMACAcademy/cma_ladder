/** Written units of S13: a slow process is designed anew, whether a firm needs re-engineering, and further rules for a new process. */
import type { DeskUnit } from '../types';
import { reasonsUnit } from './S13.reasons';
import { redesignUnit } from './S13.redesign';
import { rulesUnit } from './S13.rules';

export const units: readonly DeskUnit[] = [redesignUnit, reasonsUnit, rulesUnit];
