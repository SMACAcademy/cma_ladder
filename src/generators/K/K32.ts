import type { Template } from '../api';
import { figureTemplates } from './K32.figures';
import { wordTemplates } from './K32.words';

/** K32 Reconciling actual, standard and budgeted profit. */
export const templates: Template[] = [...figureTemplates, ...wordTemplates];
