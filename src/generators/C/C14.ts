/**
 * C14 Cost Accounting Standards 13 to 24: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C14.figures';
import { wordTemplates } from './C14.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
