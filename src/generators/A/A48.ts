/**
 * A48 Amalgamation of firms. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A48.figures';
import { wordTemplates } from './A48.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
