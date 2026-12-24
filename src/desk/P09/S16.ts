/** Written units of S16: four problems and four tools, and an old trade that is pushed aside. */
import type { DeskUnit } from '../types';
import { disruptUnit } from './S16.disrupt';
import { toolsUnit } from './S16.tools';

export const units: readonly DeskUnit[] = [toolsUnit, disruptUnit];
