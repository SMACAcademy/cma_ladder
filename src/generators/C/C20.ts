/**
 * C20 Joint products and by-products: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C20.figures';
import { wordTemplates } from './C20.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
