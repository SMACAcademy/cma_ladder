/** R15 Forward rates and covered interest arbitrage. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { carryTemplates } from './R15.carry';
import { pointTemplates } from './R15.points';
import { wordTemplates } from './R15.words';

export const templates: Template[] = [...wordTemplates, ...pointTemplates, ...carryTemplates];
