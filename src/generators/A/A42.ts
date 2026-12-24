/**
 * A42 Partnership: appropriation, capitals, guarantee and past adjustments. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A42.figures';
import { wordTemplates } from './A42.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
