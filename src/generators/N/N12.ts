/** N12 Crashing a project: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N12.figures';
import { wordTemplates } from './N12.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
