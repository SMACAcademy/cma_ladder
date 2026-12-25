/** V14 Break-even rent, implicit rate and rent plans. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { planTemplates } from './V14.plans';
import { sideTemplates } from './V14.sides';
import { wordTemplates } from './V14.words';

export const templates: Template[] = [...wordTemplates, ...sideTemplates, ...planTemplates];
