/** Written units of S16: four problems and four tools, an old trade that is pushed aside, and three services from the cloud. */
import type { DeskUnit } from '../types';
import { cloudUnit } from './S16.cloud';
import { disruptUnit } from './S16.disrupt';
import { toolsUnit } from './S16.tools';

export const units: readonly DeskUnit[] = [toolsUnit, disruptUnit, cloudUnit];
