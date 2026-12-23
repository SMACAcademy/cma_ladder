/**
 * C18 Job and batch costing: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C18.figures';
import { wordTemplates } from './C18.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
