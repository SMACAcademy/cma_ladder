/**
 * C16 Reconciling costing and financial profit: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C16.figures';
import { wordTemplates } from './C16.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
