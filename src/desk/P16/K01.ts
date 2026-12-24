/** K01 Strategic cost management across the value chain: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { chainsUnit } from './K01.chains';
import { pathsUnit } from './K01.paths';
import { theoryUnit } from './K01.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(chainsUnit), pathsUnit, theoryUnit];
