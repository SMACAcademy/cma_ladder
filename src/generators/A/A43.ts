/**
 * A43 Goodwill, and admission of a partner. Question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { ratioTemplates } from './A43.ratios';
import { valueTemplates } from './A43.values';
import { wordTemplates } from './A43.words';

export const templates: Template[] = [...wordTemplates, ...ratioTemplates, ...valueTemplates];
