/** Written units of S01: a strategic decision and its marks, strategic management in a small firm, and what follows from a strategic decision. */
import type { DeskUnit } from '../types';
import { decisionUnit } from './S01.decision';
import { effectsUnit } from './S01.effects';
import { processUnit } from './S01.process';

export const units: readonly DeskUnit[] = [decisionUnit, processUnit, effectsUnit];
