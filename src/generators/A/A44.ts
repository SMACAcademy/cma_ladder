/**
 * A44 Retirement of a partner. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A44.figures';
import { wordTemplates } from './A44.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
