import type { DeskUnit } from '../types';
import { scopeUnit } from './T01.scope';
import { systemUnit } from './T01.system';
import { trendsUnit } from './T01.trends';

/** T01 Operations management: scope, modern features and trends. */
export const units: readonly DeskUnit[] = [systemUnit, trendsUnit, scopeUnit];
