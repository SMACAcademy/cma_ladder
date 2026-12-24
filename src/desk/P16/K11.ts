import { wholeQuestion } from '../desk';
import type { DeskUnit } from '../types';
import { bricksUnit } from './K11.bricks';
import { farmUnit } from './K11.farm';
import { grassUnit } from './K11.grass';
import { toysUnit } from './K11.toys';

/** K11 Shut down, sell or process further, and product mix. */
export const units: readonly DeskUnit[] = [wholeQuestion(toysUnit), wholeQuestion(grassUnit), bricksUnit, farmUnit];
