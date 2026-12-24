/** T27 Kinds of maintenance and their costs: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T27.figures';
import { wordTemplates } from './T27.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
