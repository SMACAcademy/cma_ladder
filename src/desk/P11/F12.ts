import type { DeskUnit } from '../types';
import { altmanUnit } from './F12.altman';
import { beneishUnit } from './F12.beneish';
import { piotroskiUnit } from './F12.piotroski';

/** F12 Financial scores: Altman, Beneish and Piotroski. */
export const units: readonly DeskUnit[] = [altmanUnit, beneishUnit, piotroskiUnit];
