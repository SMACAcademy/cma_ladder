import type { Template } from '../api';
import { figureTemplates } from './K23.figures';
import { wordTemplates } from './K23.words';

/** K23 Just in time and its measures. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
