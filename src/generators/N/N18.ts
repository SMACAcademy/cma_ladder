/** N18 Tools for data analytics: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './N18.figures';
import { wordTemplates } from './N18.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
