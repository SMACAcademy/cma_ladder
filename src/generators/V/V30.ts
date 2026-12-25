/** V30 Efficient frontier and capital market line. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { frontierTemplates } from './V30.frontier';
import { lineTemplates } from './V30.line';
import { wordTemplates } from './V30.words';

export const templates: Template[] = [...wordTemplates, ...frontierTemplates, ...lineTemplates];
