import type { DeskUnit } from '../types';
import { equityUnit } from './F16.equity';
import { sourcesUnit } from './F16.sources';
import { yieldUnit } from './F16.yield';

/** F16 Cost of debt, preference shares, equity and retained earnings. */
export const units: readonly DeskUnit[] = [sourcesUnit, yieldUnit, equityUnit];
