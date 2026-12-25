/** R02 Forwards and futures: features, margins and pricing: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { accountUnit } from './R02.account';
import { carryUnit } from './R02.carry';
import { indexUnit } from './R02.index';
import { theoryUnit } from './R02.theory';

export const units: readonly DeskUnit[] = [carryUnit, accountUnit, indexUnit, theoryUnit];
