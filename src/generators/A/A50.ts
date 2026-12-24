/**
 * A50 Accounts of a limited liability partnership. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A50.figures';
import { wordTemplates } from './A50.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
