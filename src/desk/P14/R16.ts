/** R16 Parity relationships: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { gapsUnit } from './R16.gaps';
import { planUnit } from './R16.plan';
import { rivalUnit } from './R16.rival';
import { theoryUnit } from './R16.theory';

export const units: readonly DeskUnit[] = [planUnit, gapsUnit, rivalUnit, theoryUnit];
