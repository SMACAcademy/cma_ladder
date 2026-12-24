/** T19 Line balancing: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T19.figures';
import { wordTemplates } from './T19.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
