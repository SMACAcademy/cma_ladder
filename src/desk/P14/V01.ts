/** V01 Project cash flows: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { exchangeUnit } from './V01.exchange';
import { launchUnit } from './V01.launch';
import { reportUnit } from './V01.report';
import { speedUnit } from './V01.speed';

export const units: readonly DeskUnit[] = [launchUnit, exchangeUnit, speedUnit, reportUnit];
