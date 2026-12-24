import type { Template } from '../api';
import { figureTemplates } from './K30.figures';
import { wordTemplates } from './K30.words';

/** K30 Sales and profit variances in marginal and absorption costing. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
