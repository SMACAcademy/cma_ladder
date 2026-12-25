/** T25 Floats, and shortening a project: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './T25.figures';
import { wordTemplates } from './T25.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
