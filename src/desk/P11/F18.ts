import type { DeskUnit } from '../types';
import { blockUnit } from './F18.block';
import { newLineUnit } from './F18.newLine';
import { replacementUnit } from './F18.replacement';

/** F18 Capital budgeting: the process and the cash flows. */
export const units: readonly DeskUnit[] = [newLineUnit, replacementUnit, blockUnit];
