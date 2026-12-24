import type { DeskUnit } from '../types';
import { eventsUnit } from './T24.events';
import { pathsUnit } from './T24.paths';
import { reviewUnit } from './T24.review';

/** T24 Networks and the critical path. */
export const units: readonly DeskUnit[] = [pathsUnit, eventsUnit, reviewUnit];
