/** V30 Efficient frontier and capital market line: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { fundUnit } from './V30.fund';
import { ratesUnit } from './V30.rates';
import { talkUnit } from './V30.talk';
import { touchUnit } from './V30.touch';

export const units: readonly DeskUnit[] = [touchUnit, fundUnit, ratesUnit, talkUnit];
