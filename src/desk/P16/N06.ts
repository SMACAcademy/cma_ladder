/** Written units of N06: contracts for teams, a new machine, a round trip through five towns, and the homes of crews. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { contractsUnit } from './N06.contracts';
import { crewsUnit } from './N06.crews';
import { machineUnit } from './N06.machine';
import { roundUnit } from './N06.round';

export const units: readonly DeskUnit[] = [wholeQuestion(contractsUnit), machineUnit, roundUnit, crewsUnit];
