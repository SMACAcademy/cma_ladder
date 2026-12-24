/**
 * A45 Death of a partner, and joint life policy. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A45.figures';
import { wordTemplates } from './A45.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
