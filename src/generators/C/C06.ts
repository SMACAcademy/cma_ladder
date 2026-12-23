/**
 * C06 Cost terms, classification and the full cost sheet: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { estimateTemplates } from './C06.estimates';
import { figureTemplates } from './C06.figures';
import { wordTemplates } from './C06.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...estimateTemplates];
