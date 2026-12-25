import type { Template } from '../api';
import { figureTemplates } from './K29.figures';
import { wordTemplates } from './K29.words';

/** K29 Controllable variances, and the relevant cost approach. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
