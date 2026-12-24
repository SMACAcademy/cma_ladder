/**
 * A49 Conversion or sale of a firm to a company. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { figureTemplates } from './A49.figures';
import { wordTemplates } from './A49.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates];
