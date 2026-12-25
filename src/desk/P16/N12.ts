import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { backUnit } from './N12.back';
import { bonusUnit } from './N12.bonus';
import { lengthUnit } from './N12.length';
import { rushUnit } from './N12.rush';
export const units: readonly DeskUnit[] = [wholeQuestion(lengthUnit), backUnit, rushUnit, bonusUnit];
