/**
 * C03 Classification of costs: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './C03.figures';
import { wordTemplates } from './C03.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
