import type { DeskUnit } from '../types';
import { billUnit } from './F08.bill';
import { papersUnit } from './F08.papers';
import { repoUnit } from './F08.repo';

/** F08 Money market and its instruments. */
export const units: readonly DeskUnit[] = [papersUnit, billUnit, repoUnit];
