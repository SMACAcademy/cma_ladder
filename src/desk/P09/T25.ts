import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { crashUnit } from './T25.crash';
import { floatsUnit } from './T25.floats';
import { peopleUnit } from './T25.people';

/** T25 Floats, and shortening a project. */
export const units: readonly DeskUnit[] = [floatsUnit, wholeQuestion(crashUnit), peopleUnit];
