/** K05 Quality in a competitive market, and total quality management: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { stayUnit } from './K05.stay';
import { praiseUnit } from './K05.theory';
import { vitalUnit } from './K05.vital';

export const units: readonly DeskUnit[] = [vitalUnit, stayUnit, praiseUnit];
