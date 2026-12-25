import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { batchesUnit } from './K27.batches';
import { limitsUnit, lookUnit } from './K27.look';
import { mixUnit } from './K27.mix';

/** K27 Cost variances in depth, and their investigation. */
export const units: readonly DeskUnit[] = [wholeQuestion(mixUnit), lookUnit, limitsUnit, batchesUnit];
