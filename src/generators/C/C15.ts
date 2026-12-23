/**
 * C15 Cost ledgers and control accounts: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C15.figures';
import { wordTemplates } from './C15.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
