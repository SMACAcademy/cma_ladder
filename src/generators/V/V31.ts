/** V31 Asset allocation, active and passive. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { costTemplates } from './V31.costs';
import { mixTemplates } from './V31.mix';
import { planTemplates } from './V31.plans';
import { wordTemplates } from './V31.words';

export const templates: Template[] = [...wordTemplates, ...mixTemplates, ...planTemplates, ...costTemplates];
