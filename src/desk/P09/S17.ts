/** Written units of S17: two channels in figures, and content along the journey of the buyer. */
import type { DeskUnit } from '../types';
import { campaignUnit } from './S17.campaign';
import { mixUnit } from './S17.mix';

export const units: readonly DeskUnit[] = [campaignUnit, mixUnit];
