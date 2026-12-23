/** C28 Functional budgets and the cash budget: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { cashTemplates } from './C28.cash';
import { functionalTemplates } from './C28.figures';
import { wordTemplates } from './C28.words';

export const templates: Template[] = [...wordTemplates, ...functionalTemplates, ...cashTemplates];
