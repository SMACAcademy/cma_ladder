/**
 * A46 Dissolution of a firm, and insolvency of partners. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A46.figures';
import { wordTemplates } from './A46.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
