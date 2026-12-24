import type { DeskUnit } from '../types';
import { agentUnit, contractUnit } from './A37.books';
import { bothUnit, yearsUnit } from './A37.memorandum';

/** A37 Joint venture: every method of keeping the accounts. */
export const units: readonly DeskUnit[] = [contractUnit, bothUnit, agentUnit, yearsUnit];
