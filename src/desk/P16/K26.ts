/** K26 Benchmarking: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { claimsUnit } from './K26.claims';
import { theoryUnit } from './K26.theory';
import { whereUnit } from './K26.where';

export const units: readonly DeskUnit[] = [claimsUnit, whereUnit, theoryUnit];
