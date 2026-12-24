/** A31 Cash book and bank reconciliation: all templates of the topic. */
import type { Template } from '../api';
import { figureTemplates } from './A31.figures';
import { wordTemplates } from './A31.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
