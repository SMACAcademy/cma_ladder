import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { betaUnit } from './F03.beta';
import { mixUnit } from './F03.mix';
import { portfolioUnit } from './F03.portfolio';
import { statesUnit } from './F03.states';

/** F03 Risk, return and the capital asset pricing model. */
export const units: readonly DeskUnit[] = [wholeQuestion(statesUnit), betaUnit, mixUnit, portfolioUnit];
