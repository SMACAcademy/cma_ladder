/** K17 Product life cycle costing: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { declineUnit } from './K17.decline';
import { plansUnit } from './K17.plans';
import { theoryUnit } from './K17.theory';
import { tracedUnit } from './K17.traced';

export const units: readonly DeskUnit[] = [plansUnit, tracedUnit, declineUnit, theoryUnit];
