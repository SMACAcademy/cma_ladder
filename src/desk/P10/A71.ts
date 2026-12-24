import type { DeskUnit } from '../types';
import { convertUnit } from './A71.convert';
import { fundUnit } from './A71.fund';
import { lumpUnit } from './A71.lump';
import { ownUnit } from './A71.own';
import { theoryUnit } from './A71.theory';

/** A71 Redemption of debentures. */
export const units: readonly DeskUnit[] = [lumpUnit, ownUnit, fundUnit, convertUnit, theoryUnit];
