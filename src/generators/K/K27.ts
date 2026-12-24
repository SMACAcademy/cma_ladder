import type { Template } from '../api';
import { figureTemplates } from './K27.figures';
import { wordTemplates } from './K27.words';

/** K27 Cost variances in depth, and their investigation. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
