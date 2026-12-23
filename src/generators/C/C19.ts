/**
 * C19 Contract costing: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C19.figures';
import { wordTemplates } from './C19.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
