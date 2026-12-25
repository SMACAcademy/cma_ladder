/** Written units of S17: two channels in figures, content along the journey of the buyer, and the uses of a social network. */
import type { DeskUnit } from '../types';
import { campaignUnit } from './S17.campaign';
import { mixUnit } from './S17.mix';
import { socialUnit } from './S17.social';

export const units: readonly DeskUnit[] = [campaignUnit, mixUnit, socialUnit];
