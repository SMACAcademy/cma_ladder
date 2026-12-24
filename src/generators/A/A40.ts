/**
 * A40 Incomplete records: profit from statements of affairs: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A40.figures';
import { wordTemplates } from './A40.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
