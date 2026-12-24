import type { DeskUnit } from '../types';
import { ovenUnit } from './F19.oven';
import { rivalsUnit } from './F19.rivals';
import { targetsUnit } from './F19.targets';

/** F19 Payback and accounting rate of return. */
export const units: readonly DeskUnit[] = [ovenUnit, rivalsUnit, targetsUnit];
