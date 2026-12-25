/** T15 Job evaluation, and the assignment problem: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T15.figures';
import { wordTemplates } from './T15.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
