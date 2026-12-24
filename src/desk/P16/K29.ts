/** K29 Controllable variances, and the relevant cost approach: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { lotUnit } from './K29.lot';
import { reportUnit } from './K29.report';
import { scarceUnit } from './K29.scarce';
import { stopsUnit } from './K29.stops';

export const units: readonly DeskUnit[] = [wholeQuestion(scarceUnit), reportUnit, stopsUnit, lotUnit];
