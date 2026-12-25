import type { Template } from '../api';
import { figureTemplates } from './K31.figures';
import { wordTemplates } from './K31.words';

/** K31 Activity ratios, budgets and profit planning. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
