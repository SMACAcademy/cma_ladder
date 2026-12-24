import type { Template } from '../api';
import { figureTemplates } from './K33.figures';
import { wordTemplates } from './K33.words';

/** K33 Uniform costing and inter-firm comparison. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
