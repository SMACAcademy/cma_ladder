/**
 * C11 Direct expenses and sharing overheads: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C11.figures';
import { wordTemplates } from './C11.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
