import type { DeskUnit } from '../types';
import { bandsUnit } from './F17.bands';
import { loanUnit } from './F17.loan';
import { weightsUnit } from './F17.weights';

/** F17 Weighted average and marginal cost of capital. */
export const units: readonly DeskUnit[] = [weightsUnit, bandsUnit, loanUnit];
