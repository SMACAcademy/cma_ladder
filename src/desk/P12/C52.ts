/** Written units of C52: a test before the launch, two uncertain things, building in stages, and theory. */
import type { DeskUnit } from '../types';
import { theoryUnit } from './C52.theory';
import { laterUnit, testUnit, twoUnit } from './C52.trees';

export const units: readonly DeskUnit[] = [testUnit, twoUnit, laterUnit, theoryUnit];
