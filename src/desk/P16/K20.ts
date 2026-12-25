/** K20 Decision trees and the value of information: written questions. Only this file is picked up by the catalogue. */
import type { DeskUnit } from '../types';
import { reportUnit } from './K20.report';
import { stagesUnit } from './K20.stages';
import { theoryUnit } from './K20.theory';
import { waitUnit } from './K20.wait';

export const units: readonly DeskUnit[] = [stagesUnit, reportUnit, waitUnit, theoryUnit];
