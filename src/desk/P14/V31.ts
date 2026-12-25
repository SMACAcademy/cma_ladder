/** V31 Asset allocation, active and passive: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { bandUnit } from './V31.band';
import { boardUnit } from './V31.board';
import { coreUnit } from './V31.core';
import { plansUnit } from './V31.plans';

export const units: readonly DeskUnit[] = [plansUnit, bandUnit, coreUnit, boardUnit];
