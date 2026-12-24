/** A56 Insurance claim for loss of profit: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A56.figures';
import { tfTemplates, wordTemplates } from './A56.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
