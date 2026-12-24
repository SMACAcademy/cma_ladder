/** Written units of N16: a whole question on averages and a peak, a line with a season and the staff, link relatives, a campaign, and theory. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { campaignUnit } from './N16.campaign';
import { handsUnit } from './N16.hands';
import { staffUnit } from './N16.staff';
import { theoryUnit } from './N16.theory';
import { worksUnit } from './N16.works';

export const units: readonly DeskUnit[] = [wholeQuestion(worksUnit), staffUnit, handsUnit, campaignUnit, theoryUnit];
