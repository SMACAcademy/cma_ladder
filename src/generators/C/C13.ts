/**
 * C13 Cost Accounting Standards 1 to 12: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C13.figures';
import { wordTemplates } from './C13.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
