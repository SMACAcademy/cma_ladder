/** Written units of N04: three first plans and the best one, two loads that fall together, three carriers, and an extra order. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { equalUnit } from './N04.equal';
import { offersUnit } from './N04.offers';
import { orderUnit } from './N04.order';
import { startsUnit } from './N04.starts';

export const units: readonly DeskUnit[] = [wholeQuestion(startsUnit), equalUnit, offersUnit, orderUnit];
