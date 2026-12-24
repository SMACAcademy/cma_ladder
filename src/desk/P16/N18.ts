/** Written units of N18: a dashboard and a line to give up, two carriers and their mix, tools for four tasks, and four claims. */
import type { DeskUnit } from '../types';
import { carriersUnit } from './N18.carriers';
import { claimsUnit } from './N18.claims';
import { linesUnit } from './N18.lines';
import { toolsUnit } from './N18.tools';

export const units: readonly DeskUnit[] = [linesUnit, carriersUnit, toolsUnit, claimsUnit];
