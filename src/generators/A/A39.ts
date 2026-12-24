/**
 * A39 Not-for-profit organisations: all three statements: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A39.figures';
import { wordTemplates } from './A39.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
