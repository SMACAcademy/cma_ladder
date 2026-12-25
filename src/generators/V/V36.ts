/** V36 Timing, selection, style and portfolio revision. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { planTemplates } from './V36.plans';
import { sourceTemplates } from './V36.source';
import { wordTemplates } from './V36.words';

export const templates: Template[] = [...wordTemplates, ...sourceTemplates, ...planTemplates];
