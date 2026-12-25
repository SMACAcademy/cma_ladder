/** Written units of S05: centres with a shared store, the change of EVA, limited capital, and what to settle before heads are judged by EVA. */
import type { DeskUnit } from '../types';
import { capitalUnit } from './S05.capital';
import { changeUnit, sharedUnit } from './S05.centres';
import { theoryUnit } from './S05.theory';

export const units: readonly DeskUnit[] = [sharedUnit, changeUnit, capitalUnit, theoryUnit];
