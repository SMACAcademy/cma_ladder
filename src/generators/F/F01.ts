/** F01 Financial management: goals, functions and the finance head: question templates. */
import type { Template } from '../api';
import { figureTemplates } from './F01.figures';
import { wordTemplates } from './F01.words';

export const templates: Template[] = [...figureTemplates, ...wordTemplates];
