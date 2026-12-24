/**
 * A47 Piecemeal distribution of cash. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A47.figures';
import { wordTemplates } from './A47.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
