/**
 * C17 Integrated accounts: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C17.figures';
import { wordTemplates } from './C17.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
