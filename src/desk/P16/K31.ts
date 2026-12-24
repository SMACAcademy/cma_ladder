/** K31 Activity ratios, budgets and profit planning: written exam questions. */
import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { planUnit } from './K31.plan';
import { quarterUnit } from './K31.quarter';
import { shopsUnit } from './K31.shops';
import { theoryUnit } from './K31.theory';

export const units: readonly DeskUnit[] = [wholeQuestion(quarterUnit), planUnit, shopsUnit, theoryUnit];
