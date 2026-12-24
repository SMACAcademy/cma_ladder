import type { DeskUnit } from '../types';
import { hospitalUnit, hotelUnit, schoolUnit } from './U20.houses';
import { programmeUnit } from './U20.programme';

/** U20 Audit of schools, hospitals and hotels. */
export const units: readonly DeskUnit[] = [schoolUnit, hospitalUnit, hotelUnit, programmeUnit];
