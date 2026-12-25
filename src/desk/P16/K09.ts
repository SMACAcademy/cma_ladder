import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { coachesUnit } from './K09.coaches';
import { contractUnit } from './K09.contract';
import { notesUnit } from './K09.notes';
import { stoppedUnit } from './K09.stopped';

/** K09 Relevant costs. */
export const units: readonly DeskUnit[] = [wholeQuestion(contractUnit), stoppedUnit, wholeQuestion(coachesUnit), notesUnit];
